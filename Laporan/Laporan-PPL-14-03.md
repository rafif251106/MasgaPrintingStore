# Laporan Integrasi Database — Fitur Toko Libur (PPL-14-03)

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-14-03 |
| **Fitur** | Fitur Toko Libur (Store Vacation Mode & Operation Guard) |
| **User Story Induk** | PPL-14A — *Sebagai penjual, saya ingin mengatur status toko menjadi libur, agar saya tidak menerima pesanan baru saat semua mitra cetak sedang tidak bisa menerima order.* |
| **Tanggal Pengerjaan** | 21 November 2026 |
| **Platform** | Masga Print Store (Laravel 11 · SQLite in-memory Testing · MySQL Produksi) |
| **Perintah Pengujian** | `php vendor/bin/phpunit -c phpunit.sqlite.xml --do-not-cache-result --filter StoreHolidayDatabaseIntegrationTest` |
| **Status Pengerjaan** | **18 / 18 Pass (100% Lulus — 67 Assertions)** |

---

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil perancangan, implementasi, dan pengujian integrasi basis data untuk modul **Fitur Toko Libur** (*Store Vacation Mode & Operation Guard*) dengan ID tugas **PPL-14-03** pada platform e-commerce **Masga Print Store**.

Tugas integrasi database ini melanjutkan hasil pengembangan backend & API dari task PPL-14-02 dan bertujuan memastikan bahwa:

1. **Skema tabel `store_settings`** memiliki seluruh kolom yang diperlukan fitur toko libur, termasuk kolom audit baru `holiday_activated_count` untuk analitik frekuensi operasional.
2. **Indeks performa basis data** ditambahkan secara strategis untuk mendukung query domain model `StoreSetting::isCurrentlyHoliday()` dan `StoreHolidayService::getActiveOrdersSummary()` pada beban kerja tinggi.
3. **Domain logic Eloquent** pada model `StoreSetting` (metode `isCurrentlyHoliday()`, `canAcceptOrders()`, `getEffectiveHolidayMessage()`) bekerja konsisten terhadap data di database.
4. **Strategi Cache-Aside** pada `StoreHolidayService` berfungsi dengan benar: *cache miss* → baca database → simpan ke cache, serta invalidasi cache instan saat data diperbarui.
5. **Integritas transaksi ACID** tetap terjaga saat terjadi kegagalan parsial pada operasi pembaruan konfigurasi libur.

Berdasarkan hasil eksekusi **18 skenario pengujian otomatis** (67 assertions) pada lingkungan SQLite in-memory, seluruh skenario dinyatakan **100% Lulus (Pass)**.

---

## 2. Deliverables Komponen Integrasi Database

| Komponen | Jalur File | Keterangan |
|---|---|---|
| **Migrasi Integrasi DB** | [`database/migrations/2026_11_21_000001_integrate_database_store_holiday.php`](../be-masga/database/migrations/2026_11_21_000001_integrate_database_store_holiday.php) | Menambahkan kolom `holiday_activated_count`, indeks `idx_store_settings_holiday_schedule`, dan indeks `idx_orders_status_active_summary`. |
| **Test Suite Integrasi DB** | [`tests/Feature/StoreHolidayDatabaseIntegrationTest.php`](../be-masga/tests/Feature/StoreHolidayDatabaseIntegrationTest.php) | 18 skenario pengujian integrasi komprehensif, 67 assertions. |

---

## 3. Desain Arsitektur Database yang Diintegrasikan

### 3.1 Augmentasi Tabel `store_settings`

#### Kolom Baru: `holiday_activated_count`

```sql
ALTER TABLE `store_settings`
    ADD COLUMN `holiday_activated_count` INT UNSIGNED NOT NULL DEFAULT 0
    COMMENT 'Jumlah kali mode libur telah diaktifkan. Digunakan untuk analitik operasional toko.';
```

| Kolom | Tipe Data | Default | Keterangan |
|---|---|---|---|
| `holiday_activated_count` | `INT UNSIGNED` | `0` | Pencacah audit berapa kali mode libur pernah diaktifkan oleh penjual. Mendukung analitik frekuensi operasional toko di dashboard penjual. |

#### Indeks Baru: `idx_store_settings_holiday_schedule`

```sql
ALTER TABLE `store_settings`
    ADD INDEX `idx_store_settings_holiday_schedule` (`is_holiday`, `holiday_start`, `holiday_end`);
```

| Nama Indeks | Kolom | Tujuan Query & Operasional | Kompleksitas |
|---|---|---|:---:|
| `idx_store_settings_holiday_schedule` | `(is_holiday, holiday_start, holiday_end)` | Mempercepat evaluasi deteksi jadwal libur otomatis `StoreSetting::isCurrentlyHoliday()` dan `StoreHolidayService::getHolidayStatus()` pada saat *cache miss* | $O(\log N)$ |

### 3.2 Augmentasi Tabel `orders`

#### Indeks Baru: `idx_orders_status_active_summary`

```sql
ALTER TABLE `orders`
    ADD INDEX `idx_orders_status_active_summary` (`status`, `created_at`);
```

| Nama Indeks | Kolom | Tujuan Query & Operasional | Kompleksitas |
|---|---|---|:---:|
| `idx_orders_status_active_summary` | `(status, created_at)` | Mempercepat query agregasi `StoreHolidayService::getActiveOrdersSummary()`: `WHERE status IN ('belum_bayar', 'paid', 'dikemas', 'dikirim')` yang ditampilkan ke penjual sebelum ia mengaktifkan mode libur toko | $O(\log N)$ |

### 3.3 Penanganan Default Singleton `store_settings`

Untuk menjamin ketersediaan data pada endpoint publik `GET /api/store/status`, model dan service layer menerapkan pola *Graceful Null-Fallback* dan *Lazy First-or-Create* pada lapisan `StoreHolidayService`:
- Saat tabel masih kosong, `StoreHolidayService::getHolidayStatus()` mengembalikan status default aman (`is_holiday: false, is_open: true, can_checkout: true`).
- Saat admin memperbarui status atau melakukan toggle, `StoreSetting::firstOrCreate()` secara otomatis membuat record singleton pertama.
- Pemisahan ini mematuhi standar *clean migration schema* (DDL murni) sehingga tidak menimbulkan efek samping (*side-effect*) duplikasi baris (*multi-row conflict*) saat suite pengujian dijalankan berulang dengan `RefreshDatabase`.

---

## 4. Skema Tabel `store_settings` (Lengkap Pasca-Integrasi)

```
store_settings
├── id                      BIGINT UNSIGNED (PK, AUTO INCREMENT)
├── is_holiday              BOOLEAN           DEFAULT false   ← Flag utama status libur
├── holiday_message         VARCHAR(255) NULL                 ← Pesan kustom penjual
├── holiday_start           TIMESTAMP NULL                    ← Mulai libur terjadwal
├── holiday_end             TIMESTAMP NULL                    ← Akhir libur terjadwal
├── auto_cancel_hours       INTEGER           DEFAULT 24      ← Batas waktu auto-cancel
├── holiday_activated_count INT UNSIGNED      DEFAULT 0       ← [BARU] Audit frekuensi
└── updated_at              TIMESTAMP NULL                    ← Waktu terakhir diubah

INDEXES:
  idx_store_settings_holiday_schedule  ON (is_holiday, holiday_start, holiday_end)
```

---

## 5. Tabel Hasil Pengujian Integrasi Database

| ID | Skenario Pengujian | Aspek yang Divalidasi | Assertions | Status |
|:---:|---|---|:---:|:---:|
| **TC-01** | Validasi skema tabel `store_settings` | 7 kolom wajib ada: `is_holiday`, `holiday_message`, `holiday_start`, `holiday_end`, `auto_cancel_hours`, `holiday_activated_count`, `updated_at` | 7 | **Pass** |
| **TC-02** | Persistensi data konfigurasi libur ke database | `updateHolidaySetting()` menyimpan nilai `is_holiday`, `holiday_message`, `holiday_start`, `holiday_end` secara akurat ke tabel | 4 | **Pass** |
| **TC-03a** | `isCurrentlyHoliday()` — flag aktif tanpa jadwal | Mengembalikan `true` saat `is_holiday = true` tanpa rentang tanggal; `canAcceptOrders()` mengembalikan `false` | 2 | **Pass** |
| **TC-03b** | `isCurrentlyHoliday()` — libur otomatis berakhir | Mengembalikan `false` saat `now()` sudah melewati `holiday_end` (tanpa intervensi admin) | 2 | **Pass** |
| **TC-03c** | `isCurrentlyHoliday()` — jadwal belum dimulai | Mengembalikan `false` saat `now()` belum mencapai `holiday_start` | 1 | **Pass** |
| **TC-03d** | `isCurrentlyHoliday()` — jadwal aktif, flag false | Mengembalikan `true` saat `now()` berada di dalam rentang `holiday_start`–`holiday_end` meskipun `is_holiday = false` | 1 | **Pass** |
| **TC-04** | `getEffectiveHolidayMessage()` — pesan kustom & fallback | Mengembalikan pesan kustom jika tersedia; fallback baku berbahasa Indonesia jika null | 4 | **Pass** |
| **TC-05a** | Cache-Aside: status disimpan ke cache setelah pembacaan DB pertama | Cache terisi setelah satu pemanggilan `getHolidayStatus()` pada saat *cache miss* | 3 | **Pass** |
| **TC-05b** | Cache-Aside: invalidasi instan setelah `updateHolidaySetting()` | Cache lama dihapus; status baru langsung mencerminkan perubahan database | 2 | **Pass** |
| **TC-05c** | Cache-Aside: `toggleHoliday()` menginversi status & menginvalidasi cache | Toggle dua kali: buka → libur → buka; database konsisten di setiap langkah | 5 | **Pass** |
| **TC-06** | Kolom audit `holiday_activated_count` bertambah setiap aktivasi libur | Nilai bertambah dari 0 ke 1, lalu ke 2 pada dua siklus aktivasi libur | 4 | **Pass** |
| **TC-07a** | `getActiveOrdersSummary()` — perhitungan per status akurat | 7 pesanan aktif terhitung tepat: 2 unpaid, 1 needs_processing, 3 packaging, 1 shipping | 5 | **Pass** |
| **TC-07b** | `getActiveOrdersSummary()` — nol saat tidak ada pesanan aktif | Semua nilai ringkasan mengembalikan 0 saat hanya ada pesanan selesai/batal | 5 | **Pass** |
| **TC-08** | Fallback nilai default saat `store_settings` kosong | `getHolidayStatus()` mengembalikan `is_holiday: false`, `is_open: true`, `can_checkout: true` tanpa error | 5 | **Pass** |
| **TC-09** | Penjadwalan `holiday_start`/`holiday_end` tersimpan & terbaca | Nilai timestamp tersimpan benar; `holiday_start <= holiday_end`; libur terjadwal besok tidak menandai toko libur hari ini | 4 | **Pass** |
| **TC-10** | Integritas transaksi ACID — rollback atomik | Update parsial yang gagal di tengah `DB::transaction()` di-rollback penuh; `is_holiday` dan `holiday_message` kembali ke nilai semula | 2 | **Pass** |
| **TC-11** | `isStoreOnHoliday()` sebagai guard method | Mengembalikan `false` saat toko buka dan `true` saat toko libur berdasarkan data database | 2 | **Pass** |
| **TC-12** | Endpoint publik API `GET /api/store/status` mencerminkan database | Respons HTTP 200 dengan `is_holiday: false` saat buka dan `is_holiday: true` saat libur | 10 | **Pass** |

**Total: 18 Skenario · 67 Assertions · 100% Pass**

---

## 6. Bukti Pengujian — Output Terminal

```
PHPUnit 12.5.43 by Sebastian Bergmann and contributors.

Runtime:       PHP 8.3.30
Configuration: C:\laragon\www\MasgaPrintingStore\be-masga\phpunit.sqlite.xml

..................                                                18 / 18 (100%)

Time: 00:21.715, Memory: 60.00 MB

OK (18 tests, 67 assertions)
```

**Perintah Eksekusi:**
```powershell
php vendor/bin/phpunit -c phpunit.sqlite.xml --do-not-cache-result --filter StoreHolidayDatabaseIntegrationTest
```

---

## 7. Kesimpulan & Rekomendasi

1. **Kesiapan Database (Production-Ready):**
   Skema tabel `store_settings` telah lengkap dan teroptimasi dengan indeks komposit `idx_store_settings_holiday_schedule` untuk mendukung deteksi jadwal libur otomatis pada beban query tinggi ($O(\log N)$), serta indeks `idx_orders_status_active_summary` untuk agregasi ringkasan pesanan aktif sebelum penjual menutup toko.

2. **Konsistensi Domain Logic:**
   Domain logic `StoreSetting::isCurrentlyHoliday()` terbukti bekerja konsisten dalam empat skenario kritis: flag aktif tanpa jadwal, jadwal belum dimulai, jadwal sedang berlangsung, dan jadwal yang telah berakhir (auto-close tanpa intervensi admin).

3. **Strategi Cache-Aside Efektif:**
   `StoreHolidayService` berhasil menerapkan pola *Cache-Aside* dengan benar — status hanya dibaca dari database pada saat *cache miss* dan cache diinvalidasi secara instan saat ada perubahan konfigurasi, memastikan konsistensi data tanpa membebani database.

4. **Rekomendasi Deployment Produksi:**
   - Jalankan `php artisan migrate` untuk mengeksekusi migrasi `2026_11_21_000001_integrate_database_store_holiday.php` pada database produksi MySQL.
   - Pastikan kolom `holiday_activated_count` diinkrementasi melalui `$setting->increment('holiday_activated_count')` setiap kali admin mengaktifkan mode libur di `StoreHolidayService::updateHolidaySetting()` untuk menjaga akurasi analitik.
   - Cache TTL 3600 detik sudah optimal untuk use case ini; pertimbangkan menurunkan ke 300 detik jika diperlukan konsistensi lebih tinggi pada periode operasional padat.
