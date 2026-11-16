# Spesifikasi Teknis Arsitektur — Auto-Cancel Pesanan (Automated Order Cancellation Engine)
**Masga Printing Store** · `be-masga` (Laravel 11 · MySQL / SQLite)

> Dokumen spesifikasi teknis dan implementasi sistem pembatalan pesanan otomatis (*Auto-Cancel Engine*) untuk menangani siklus hidup pesanan (*Order Lifecycle*), pemulihan kuota promosi, sinkronisasi gateway pembayaran, serta proteksi konkurensi (*Race Condition Safe*).

---

## 1. Latar Belakang & Tujuan

Pada platform e-commerce percetakan (*Masga Print Store*), pelanggan yang melakukan checkout pesanan diberikan batas waktu pembayaran (default **24 jam**, dapat dikonfigurasi 1–168 jam).

Jika pesanan belum dibayar dibiarkan menggantung (*abandoned checkout*):
- Kuota diskon flash sale atau kupon promo terkunci dan tidak dapat digunakan pelanggan lain.
- Antrean produksi dan pemantauan order admin terganggu oleh pesanan mati.
- Token pembayaran Midtrans Snap kedaluwarsa tanpa penanganan status di database lokal.

**Solusi yang Diterapkan:**
Mesin pembatalan otomatis (*Auto-Cancel Engine*) dengan 3 lapisan:
1. **Background Scheduled Task**: Pemindaian berkala setiap menit via Laravel Console Scheduler (`php artisan orders:cancel-expired`).
2. **On-the-Fly / Lazy Evaluation**: Evaluasi otomatis saat detail (`GET /api/checkout/{id}`) atau daftar pesanan (`GET /api/checkout`) diakses pelanggan.
3. **On-Demand Admin Sweep & Buyer Self-Cancel**: API pembatalan mandiri untuk pembeli dan sapuan massal untuk admin.

---

## 2. Siklus Hidup Pesanan (Order Lifecycle State Machine)

```
                     ┌──────────────────┐
                     │     Checkout     │
                     └─────────┬────────┘
                               │ (Buat Order)
                               ▼
                    ┌─────────────────────┐
                    │     belum_bayar     │◄───────────────────────┐
                    └──┬───────┬────────┬─┘                        │
                       │       │        │                          │
        Batas waktu    │       │        │ Pelanggan                │
        terlampaui     │       │        │ batalkan mandiri         │
       (expires_at)    │       │        ▼                          │
                       │       │  ┌───────────┐                    │
                       │       │  │   batal   │ (cancelled_by:     │
                       │       │  └───────────┘  pembeli)          │
                       │       │                                   │
                       ▼       │ Pembayaran                        │
                 ┌───────────┐ │ terkonfirmasi                     │
                 │   batal   │ │ (Midtrans settlement)             │
                 └───────────┘ ▼                                   │
                (cancelled_by: ┌───────────────────┐               │
                 sistem)       │ paid / diverifikasi│              │
                               └─────────┬─────────┘               │
                                         │ Produksi & Cetak        │
                                         ▼                         │
                               ┌───────────────────┐               │
                               │      dikemas      │               │
                               └─────────┬─────────┘               │
                                         │ Kirim via Kurir         │
                                         ▼                         │
                               ┌───────────────────┐               │
                               │      dikirim      │               │
                               └─────────┬─────────┘               │
                                         │ Pembeli terima          │
                                         ▼                         │
                               ┌───────────────────┐               │
                               │      selesai      │               │
                               └───────────────────┘               │
```

---

## 3. Mekanisme Eksekusi Auto-Cancel

Sistem menyediakan 3 kanal pemicu auto-cancel yang bermuara pada satu layanan tunggal (**`OrderCancellationService`**):

### 3.1 Background Scheduled Job (Artisan)
- Perintah: `php artisan orders:cancel-expired --limit=200`
- Didaftarkan pada [`routes/console.php`](file:///c:/laragon/www/MasgaPrintingStore/be-masga/routes/console.php):
  ```php
  Schedule::command('orders:cancel-expired --limit=200')
      ->everyMinute()
      ->withoutOverlapping(10)
      ->runInBackground();
  ```
- Memindai seluruh pesanan dengan kriteria: `status = 'belum_bayar' AND expires_at <= NOW()`

### 3.2 Lazy / Real-Time Evaluation on Read
- Diterapkan pada `CheckoutController@show` dan `CheckoutController@index`.
- Saat pelanggan membuka halaman riwayat pesanan atau detail pembayaran, jika pesanan terdeteksi telah melewati `expires_at`, sistem langsung membatalkannya sebelum merender respons JSON.

### 3.3 Admin Batch Sweep & Manual Cancel
- Admin dapat menekan tombol / memanggil endpoint `POST /api/admin/orders/cancel-expired` kapan saja dari dashboard pengelola untuk membersihkan antrean.

---

## 4. Proteksi Konkurensi & Integritas Data

Salah satu tantangan kritis pada e-commerce adalah **Race Condition** antara pemrosesan auto-cancel dengan notifikasi webhook pembayaran (mis. pembeli membayar pada detik terakhir ketika proses cancel sedang berjalan).

### 4.1 Pessimistic Row Locking (`SELECT ... FOR UPDATE`)
```php
DB::transaction(function () use ($order, $cancelledBy, $note, $changedById) {
    $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

    if (! $lockedOrder || ! in_array($lockedOrder->status, ['belum_bayar', 'menunggu_verifikasi'])) {
        return false;
    }

    $lockedOrder->update([
        'status'       => 'batal',
        'cancelled_by' => $cancelledBy,
        'cancelled_at' => Carbon::now(),
    ]);

    $payment = $lockedOrder->payment()->lockForUpdate()->first();
    if ($payment && $payment->status === 'pending') {
        $payment->update(['status' => 'expired']);
    }

    OrderStatusLog::create([...]);
});
```

### 4.2 Idempotensi & Late-Payment Protection
Pada `PaymentController@notification`:
```php
if ($oldPaymentStatus === 'paid' && $newPaymentStatus !== 'paid') {
    return ...;
}
```

---

## 5. Pemulihan Resource & Kuota Promosi

Ketika pesanan dibatalkan (baik oleh sistem, pembeli, maupun penjual), sistem otomatis memulihkan kuota promosi yang sempat terpakai via **`DiscountService@revertUsage`**:
1. Menurunkan `used_count` pada aturan diskon:
   ```sql
   UPDATE discount_rules SET used_count = used_count - 1 WHERE id = ? AND used_count > 0;
   ```
2. Menghapus baris log audit penggunaan diskon untuk order terkait (`discount_usage_logs`).
3. Melakukan *cache invalidation* pada cache produk terkait (`Cache::forget("discount_rules:{$productId}")`).
4. Memanggil API Midtrans `Midtrans\Transaction::cancel($midtransOrderId)` agar Virtual Account atau QRIS pada gateway segera ditutup dan tidak dapat lagi dibayar oleh pelanggan.

---

## 6. Spesifikasi API Endpoint

### 6.1 Modul Pelanggan / Buyer (`auth:sanctum`)

| Method | Endpoint | Deskripsi |
|:--- |:--- |:--- |
| `POST` | `/api/checkout/{id}/cancel` | Pembatalan pesanan belum bayar oleh pembeli |
| `GET` | `/api/checkout` | Daftar order pembeli (dengan auto-cancel on-the-fly) |
| `GET` | `/api/checkout/{id}` | Detail order pembeli (dengan auto-cancel on-the-fly) |

### 6.2 Modul Pengelola Toko / Admin (`auth:sanctum` + role `penjual`)

| Method | Endpoint | Deskripsi |
|:--- |:--- |:--- |
| `GET` | `/api/admin/orders` | Daftar semua pesanan toko dengan filter status, search, & pagination |
| `GET` | `/api/admin/orders/{id}` | Detail lengkap pesanan admin beserta riwayat status log |
| `POST` | `/api/admin/orders/cancel-expired` | Trigger manual pemindaian & pembatalan massal pesanan kedaluwarsa |
| `GET` | `/api/admin/orders/auto-cancel-stats` | Statistik pesanan belum bayar, kedaluwarsa, dan riwayat auto-cancel |
| `POST` | `/api/admin/orders/{id}/cancel` | Pembatalan manual oleh admin dengan input alasan pembatalan |
| `GET` | `/api/admin/store-settings/auto-cancel` | Lihat batas waktu kedaluwarsa pesanan toko (jam) |
| `PUT` | `/api/admin/store-settings/auto-cancel` | Ubah batas waktu kedaluwarsa pesanan toko (1 s.d. 168 jam) |

---

## 7. Artisan Command & Scheduled Task

```bash
# Menjalankan pemindaian default (limit 100 pesanan)
php artisan orders:cancel-expired

# Menjalankan pemindaian dengan limit kustom
php artisan orders:cancel-expired --limit=50
```

---

## 8. Matriks Pengujian Otomatis

File pengujian: **[`tests/Feature/AutoCancelOrderTest.php`](file:///c:/laragon/www/MasgaPrintingStore/be-masga/tests/Feature/AutoCancelOrderTest.php)** (14 skenario, 64 assertions, **100% Passed**).
