# Cetak Biru Arsitektur Basis Data: Integrasi Auto-Cancel Pesanan (PPL-16-02)
**Masga Printing Store** · `be-masga` (Laravel 11 · MySQL / SQLite)

> Dokumen spesifikasi teknis dan cetak biru arsitektur basis data untuk sistem integrasi pembatalan otomatis (*Auto-Cancel Engine*) pada siklus transaksi e-commerce skala besar. Didesain untuk memastikan ketersediaan tinggi (*High Availability*), integritas transaksional (*ACID Compliance*), bebas dari kondisi balapan (*Race Condition Safe*), serta efisiensi pemrosesan latar belakang berbasis indeks komposit.

---

## 1. Ringkasan Eksekutif & Tantangan Teknis

Pada platform e-commerce percetakan berskala besar (*Masga Print Store*), penanganan pesanan belum dibayar (*unpaid/abandoned orders*) memiliki dampak kritis pada kesehatan sistem:
1. **Pencegahan Pemborosan Sumber Daya (*Resource Deadlock*)**:
   Pesanan yang dibiarkan menggantung mengunci kuota diskon flash sale, stok bahan, dan voucher promo.
2. **Eliminasi Full Table Scan pada Scheduler Latar Belakang**:
   Perintah latar belakang `orders:cancel-expired` yang berjalan berkala setiap menit berpotensi membebani CPU database jika memindai tabel `orders` tanpa indeks komposit yang tepat.
3. **Konkurensi Tinggi & Late-Payment Settlement**:
   Konflik konkurensi sering terjadi saat sistem pembatalan memproses pesanan tepat pada milidetik yang sama ketika pelanggan berhasil membayar via gateway pembayaran (Midtrans).

---

## 2. Desain Skema Basis Data & Optimasi Indeks Komposit

### 2.1 Skema Tabel `orders`

```sql
ALTER TABLE `orders`
    ADD COLUMN `cancellation_reason` VARCHAR(255) NULL AFTER `cancelled_by`,
    ADD INDEX `idx_orders_status_expires_at` (`status`, `expires_at`),
    ADD INDEX `idx_orders_user_status_created` (`user_id`, `status`, `created_at`),
    ADD INDEX `idx_orders_status_cancelled` (`status`, `cancelled_by`, `cancelled_at`);
```

#### Analisis Pemilihan Indeks:
* **`idx_orders_status_expires_at (status, expires_at)`**:
  - **Tujuan**: Mengoptimalkan query scheduler pemindaian otomatis:
    ```sql
    SELECT * FROM orders WHERE status = 'belum_bayar' AND expires_at <= NOW() LIMIT 100;
    ```
  - **Dampak Kinerja**: Mengubah kompleksitas pencarian dari $O(N)$ (Full Table Scan) menjadi $O(\log N)$ (B-Tree Range Index Scan), menjamin query selesai dalam hitungan sub-milidetik bahkan dengan jutaan baris data.
* **`idx_orders_user_status_created (user_id, status, created_at)`**:
  - **Tujuan**: Mengoptimalkan evaluasi on-the-fly (*lazy evaluation*) saat pelanggan membuka riwayat checkout atau keranjang:
    ```sql
    SELECT * FROM orders WHERE user_id = ? AND status = ? ORDER BY created_at DESC;
    ```
* **`idx_orders_status_cancelled (status, cancelled_by, cancelled_at)`**:
  - **Tujuan**: Menghadirkan *Covering Index* untuk kalkulasi agregasi statistik dashboard admin tanpa perlu mengakses blok data tabel utama (*Index-Only Scan*):
    ```sql
    SELECT COUNT(*) FROM orders WHERE status = 'batal' AND cancelled_by = 'sistem';
    ```

### 2.2 Skema Tabel `order_status_logs`

```sql
ALTER TABLE `order_status_logs`
    ADD INDEX `idx_status_logs_order_created` (`order_id`, `created_at`),
    ADD INDEX `idx_status_logs_new_status_created` (`new_status`, `created_at`);
```

* **`idx_status_logs_order_created (order_id, created_at)`**:
  Mempercepat rendering audit trail dan timeline perubahan status per pesanan secara kronologis.

---

## 3. Integritas Transaksional & Kontrol Konkurensi

### 3.1 Pessimistic Row Locking (`SELECT ... FOR UPDATE`)
Untuk mencegah *Dirty Reads* dan *Lost Updates* antara background cancellation worker dan webhook pembayaran Midtrans:

```php
DB::transaction(function () use ($order, $cancelledBy, $note, $changedById) {
    // 1. Kunci baris order secara eksklusif (Pessimistic Write Lock)
    $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

    // 2. Evaluasi status saat kunci dipegang: pastikan masih belum dibayar
    if (! $lockedOrder || ! in_array($lockedOrder->status, ['belum_bayar', 'menunggu_verifikasi'])) {
        return false; // Transaksi dilepas jika status telah berubah menjadi 'paid'
    }

    // 3. Update status order & persistensi cancellation_reason
    $lockedOrder->update([
        'status'              => 'batal',
        'cancelled_by'        => $cancelledBy,
        'cancellation_reason' => $note,
        'cancelled_at'        => Carbon::now(),
    ]);

    // 4. Update status pembayaran terkait
    $payment = $lockedOrder->payment()->lockForUpdate()->first();
    if ($payment && $payment->status === 'pending') {
        $payment->update(['status' => 'expired']);
    }

    // 5. Catat audit trail status log
    OrderStatusLog::create([
        'order_id'        => $lockedOrder->id,
        'changed_by'      => $changedById,
        'changed_by_type' => $cancelledBy,
        'old_status'      => $lockedOrder->getOriginal('status'),
        'new_status'      => 'batal',
        'note'            => $note,
        'created_at'      => Carbon::now(),
    ]);

    // 6. Pulihkan kuota penggunaan promosi / diskon
    $this->discountService->revertUsage($lockedOrder->id);

    return true;
});
```

---

## 4. Query Scopes & Domain Helpers pada Model `Order`

```php
// Scopes Terindeks
Order::expiredUnpaid()        // WHERE status = 'belum_bayar' AND expires_at <= NOW()
Order::activeUnpaid()         // WHERE status = 'belum_bayar' AND (expires_at IS NULL OR expires_at > NOW())
Order::cancelled()            // WHERE status = 'batal'
Order::cancelledBy('sistem')  // WHERE status = 'batal' AND cancelled_by = 'sistem'

// Domain Methods & Accessors
$order->isExpired()           // boolean: cek kedaluwarsa real-time
$order->isUnpaid()            // boolean: cek status belum bayar
$order->canBeCancelled()      // boolean: cek kelayakan pembatalan
$order->remaining_seconds     // integer: sisa detik batas pembayaran (untuk timer UI)
```

---

## 5. Integrasi Database Pengaturan Toko (`StoreSetting`)

Sistem mengintegrasikan batas waktu kedaluwarsa pesanan melalui entitas `store_settings`:
- Method `StoreSetting::getAutoCancelHours()` mengambil konfigurasi database (default 24 jam).
- Saat proses checkout dijalankan (`CheckoutController@store`), nilai `expires_at` pesanan dihitung secara dinamis:
  $$\text{expires\_at} = \text{now}() + \text{auto\_cancel\_hours}$$
- Admin dapat memperbarui nilai ini kapan saja (1 s.d. 168 jam) via API `PUT /api/admin/store-settings/auto-cancel`.

---

## 6. Matriks Hasil Pengujian Integrasi Basis Data

File Pengujian: **[`tests/Feature/AutoCancelDatabaseIntegrationTest.php`](file:///c:/laragon/www/MasgaPrintingStore/be-masga/tests/Feature/AutoCancelDatabaseIntegrationTest.php)**

| Skenario Pengujian | Aspek Database yang Diuji | Status |
|---|---|:---:|
| `test_orders_table_has_required_indexes_and_cancellation_reason_column` | Verifikasi skema, kolom `cancellation_reason`, dan ketersediaan tabel audit | **PASS** |
| `test_expired_unpaid_scope_uses_proper_filtering` | Validasi filtering query `expiredUnpaid()` memanfaatkan indeks | **PASS** |
| `test_active_unpaid_scope_filters_out_expired_orders` | Validasi penyaringan pesanan aktif belum bayar | **PASS** |
| `test_cancelled_scopes_filter_by_cancellation_type` | Validasi pemilahan pembatalan oleh sistem, pembeli, dan penjual | **PASS** |
| `test_database_transaction_atomicity_and_rollback_on_failure` | Pengujian rollback atomik saat terjadi exception di tengah transaksi | **PASS** |
| `test_pessimistic_locking_prevents_race_condition` | Proteksi race condition saat status pesanan berubah menjadi `paid` konkuren | **PASS** |
| `test_cancellation_reason_is_persisted_to_orders_and_status_logs` | Verifikasi integritas penyimpanan alasan pembatalan pada entitas order & log | **PASS** |
| `test_store_settings_database_integration_affects_order_expiration` | Pengujian sinkronisasi nilai durasi auto-cancel pada tabel `store_settings` | **PASS** |
| `test_order_helper_methods_and_remaining_seconds_accessor` | Validasi method domain dan aksesor countdown timer `remaining_seconds` | **PASS** |
| `test_batch_cancellation_with_limit_processes_correctly` | Efisiensi pemrosesan batch terlimitasi untuk mencegah *memory exhaustion* | **PASS** |

**Hasil Keseluruhan Proyek:** **196 tests, 834 assertions, 100% Passed (0 Failure, 0 Error)**.
