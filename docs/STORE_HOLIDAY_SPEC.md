# Spesifikasi Teknis Arsitektur — Fitur Toko Libur (Store Vacation Mode & Operation Guard)
**Masga Printing Store** · `be-masga` (Laravel 11 · MySQL / SQLite)

> Dokumen spesifikasi teknis dan implementasi sistem manajemen status libur toko (*Store Vacation Mode / Holiday Mode*), perlindungan transaksi pesanan masuk (*Fail-Fast Checkout Guard*), caching konkurensi tinggi, serta penjadwalan rentang waktu operasional percetakan.

---

## 1. Latar Belakang & Kebutuhan Bisnis

Pada bisnis percetakan digital (*Masga Printing Store*), terdapat periode di mana seluruh workshop, operator cetak, maupun mitra bahan baku libur operasional (misalnya: libur nasional Hari Raya Idul Fitri, cuti bersama akhir tahun, atau masa pemeliharaan rutin mesin cetak berkapasitas tinggi).

Jika pelanggan tetap dapat membuat pesanan saat toko tutup:
1. **SLA Produksi & Pengiriman Terlanggar**: Pesanan yang masuk tidak dapat dikerjakan, memicu komplain pelanggan akibat keterlambatan (*lead time* molor).
2. **Penumpukan Beban Logistik**: Kurir ekspedisi tidak dapat melakukan pick-up paket pada workshop yang tutup.
3. **Risiko Auto-Cancel Kedaluwarsa**: Pesanan yang telah dibayar pembeli dapat mengalami kendala proses atau pembeli menuntut *refund* karena tidak mendapat kepastian.

**Sasaran Solusi:**
1. **Penjual / Admin**: Dapat mengatur status toko menjadi libur secara instan (toggle satu klik) atau terjadwal berdasarkan rentang tanggal, menyetel pesan pemberitahuan kustom, serta memantau ringkasan pesanan aktif yang masih dalam pengerjaan sebelum toko ditutup.
2. **Pembeli**: Mendapatkan notifikasi transparan di beranda, katalog, keranjang belanja, dan halaman kalkulasi ongkir (+2 hari estimasi). Sistem memblokir upaya checkout baru secara *fail-fast* dengan menjaga isi keranjang belanja tetap aman.
3. **Performa Sistem**: Menggunakan arsitektur *Cache-Aside* agar query status toko tidak membebani basis data pada trafik tinggi.

---

## 2. Alur Arsitektur & Diagram State

### 2.1 Alur Transaksi Checkout dengan Guard Toko Libur

```
      Pelanggan / Frontend
               │
               ▼
      [POST /api/checkout]
               │
               ▼
   ┌───────────────────────┐
   │ EnsureStoreIsOpen     │
   │ Middleware (Fail-Fast)│
   └───────────┬───────────┘
               │
       Apakah toko libur?
        (StoreHolidayService)
        /              \
     [YA]              [TIDAK]
      │                   │
      ▼                   ▼
HTTP 422 Error       Lanjutkan ke:
STORE_ON_HOLIDAY     - Validasi Request
- Pesanan TIDAK      - Hitung Total & Diskon
  terbuat            - DB Transaction Order
- Keranjang UTUH     - Integrasi Midtrans Snap
- Respon Informatif  - Dispatched Queue Email
```

### 2.2 Diagram Status Operasional Toko

```
                  ┌───────────────────────────────┐
                  │   Status Toko: BUKA / OPEN    │
                  │  (is_holiday = false)         │
                  └──────────────┬────────────────┘
                                 │
             ┌───────────────────┴───────────────────┐
             │                                       │
      Admin Manual Toggle                    Jadwal Terisi &
     atau Aktifkan Libur                     now() >= holiday_start
             │                                       │
             ▼                                       ▼
  ┌────────────────────────────────────────────────────────┐
  │              Status Toko: LIBUR / HOLIDAY              │
  │              (is_holiday = true)                       │
  │  - Checkout Ditolak (HTTP 422: STORE_ON_HOLIDAY)       │
  │  - Keranjang Belanja Tetap Tersimpan                   │
  │  - Banner & Notifikasi Libur Tampil di Klien           │
  │  - Estimasi Ongkos Kirim Mendapat Buffer (+2 Hari)     │
  └──────────────────────────────┬─────────────────────────┘
                                 │
             ┌───────────────────┴───────────────────┐
             │                                       │
      Admin Nonaktifkan                      Jadwal Berakhir &
      atau Toggle Buka                       now() > holiday_end
             │                                       │
             ▼                                       ▼
                  ┌───────────────────────────────┐
                  │   Status Toko: BUKA / OPEN    │
                  └───────────────────────────────┘
```

---

## 3. Desain Komponen Arsitektur

### 3.1 Basis Data & Model (`StoreSetting`)
Tabel `store_settings` bertindak sebagai penyimpan konfigurasi tunggal toko (*Singleton Setting Record*):

| Kolom | Tipe Data | Keterangan |
|---|---|---|
| `id` | `BIGINT UNSIGNED (PK)` | Identifier unik record pengaturan |
| `is_holiday` | `BOOLEAN` | Flag utama status libur (`true` = libur, `false` = buka) |
| `holiday_message` | `VARCHAR(255) NULL` | Pesan pengumuman kustom dari penjual |
| `holiday_start` | `TIMESTAMP NULL` | Tanggal & waktu mulai libur terjadwal |
| `holiday_end` | `TIMESTAMP NULL` | Tanggal & waktu selesai libur terjadwal |
| `auto_cancel_hours` | `INTEGER` | Batas waktu auto-cancel pesanan belum bayar (default 24 jam) |
| `updated_at` | `TIMESTAMP NULL` | Waktu terakhir konfigurasi diubah |

**Domain Logic pada Model (`App\Models\StoreSetting`):**
- `isCurrentlyHoliday(): bool`: Memeriksa apakah toko berstatus libur dengan mengevaluasi flag `is_holiday` serta rentang `holiday_start` dan `holiday_end`. Jika waktu sekarang telah melewati `holiday_end`, toko secara otomatis dianggap telah buka kembali tanpa menunggu cron.
- `canAcceptOrders(): bool`: Kebalikan dari `isCurrentlyHoliday()`.
- `getEffectiveHolidayMessage(): string`: Mengembalikan pesan kustom atau fallback baku berbahasa Indonesia.

### 3.2 Lapisan Layanan & Caching (`App\Services\StoreHolidayService`)
Menerapkan pola *Cache-Aside* dengan key `store:holiday_status` (TTL 3600 detik):
- `getHolidayStatus(bool $forceFresh = false): array`: Mengambil data status lengkap dari cache atau fallback ke database.
- `updateHolidaySetting(array $data): array`: Memperbarui nilai pada database dan melakukan *cache invalidation* seketika (`Cache::forget`).
- `toggleHoliday(?string $message = null): array`: Melakukan *inversion toggle* (`!is_holiday`) dengan cepat untuk kenyamanan penjual.
- `getActiveOrdersSummary(): array`: Menyediakan statistik pesanan aktif (`unpaid`, `needs_processing`, `packaging`, `shipping`) agar penjual memahami konsekuensi sebelum menutup toko.

### 3.3 Middleware Proteksi Transaksi (`App\Http\Middleware\EnsureStoreIsOpen`)
Didaftarkan dengan alias `store.open` pada `bootstrap/app.php` dan disematkan pada endpoint `POST /api/checkout`.
- Menerapkan prinsip *Fail-Fast*: Memeriksa status toko sebelum Form Request memvalidasi input panjang atau query alamat/produk dijalankan.
- Mengembalikan response `422 Unprocessable Entity` dengan payload:
  ```json
  {
    "status": "error",
    "error_code": "STORE_ON_HOLIDAY",
    "message": "Workshop percetakan sedang libur operasional sementara.",
    "data": {
      "is_holiday": true,
      "holiday_message": "...",
      "holiday_start": null,
      "holiday_end": null
    }
  }
  ```

---

## 4. Spesifikasi Kontrak RESTful API

### 4.1 Endpoint Publik

#### `GET /api/store/status` (Alias: `GET /api/store-settings/holiday`)
- **Autentikasi**: Tidak perlu (Publik)
- **Header Respons**: `Cache-Control: public, max-age=60`
- **Contoh Respons (Toko Buka)**:
  ```json
  {
    "status": "success",
    "message": "Status operasional toko berhasil diambil.",
    "data": {
      "is_holiday": false,
      "is_open": true,
      "can_checkout": true,
      "holiday_message": null,
      "effective_message": null,
      "holiday_start": null,
      "holiday_end": null,
      "updated_at": "2026-11-20T11:45:00.000000Z",
      "notice": "Toko Masga Printing buka dan siap menerima pesanan."
    }
  }
  ```
- **Contoh Respons (Toko Libur)**:
  ```json
  {
    "status": "success",
    "message": "Status operasional toko berhasil diambil.",
    "data": {
      "is_holiday": true,
      "is_open": false,
      "can_checkout": false,
      "holiday_message": "Workshop libur Idul Fitri hingga 25 Nov 2026.",
      "effective_message": "Workshop libur Idul Fitri hingga 25 Nov 2026.",
      "holiday_start": "2026-11-20T00:00:00.000000Z",
      "holiday_end": "2026-11-25T23:59:59.000000Z",
      "updated_at": "2026-11-20T11:45:00.000000Z",
      "notice": "Workshop libur Idul Fitri hingga 25 Nov 2026."
    }
  }
  ```

---

### 4.2 Endpoint Pengelola Toko (Admin / Penjual)

#### `GET /api/admin/store-settings/holiday`
- **Autentikasi**: Wajib (`auth:sanctum`), Role `penjual`
- **Tujuan**: Mengambil konfigurasi lengkap toko libur dan data analitik pesanan yang sedang aktif diproses.
- **Contoh Respons**:
  ```json
  {
    "status": "success",
    "message": "Konfigurasi status toko libur berhasil diambil.",
    "data": {
      "is_holiday": false,
      "is_open": true,
      "can_checkout": true,
      "holiday_message": null,
      "holiday_start": null,
      "holiday_end": null,
      "updated_at": "2026-11-20T11:45:00.000000Z",
      "active_orders_summary": {
        "total_active": 12,
        "unpaid": 3,
        "needs_processing": 4,
        "packaging": 3,
        "shipping": 2
      }
    }
  }
  ```

#### `PUT /api/admin/store-settings/holiday` (Alias: `PATCH`)
- **Autentikasi**: Wajib (`auth:sanctum`), Role `penjual`
- **Request Body**:
  ```json
  {
    "is_holiday": true,
    "holiday_message": "Perawatan mesin digital printing dan cuti bersama.",
    "holiday_start": "2026-11-21T00:00:00+07:00",
    "holiday_end": "2026-11-24T23:59:59+07:00"
  }
  ```
- **Validasi**:
  - `is_holiday`: Wajib, boolean.
  - `holiday_message`: Opsional, teks string maksimal 255 karakter.
  - `holiday_start`: Opsional, format tanggal/datetime valid.
  - `holiday_end`: Opsional, format tanggal/datetime valid, harus sama atau setelah `holiday_start`.

#### `POST /api/admin/store-settings/holiday/toggle`
- **Autentikasi**: Wajib (`auth:sanctum`), Role `penjual`
- **Request Body**: Opsional (`{"holiday_message": "..."}`)
- **Tujuan**: Mengubah status libur toko secara instan (on <-> off).

---

## 5. Ringkasan Hasil Pengujian Otomatis (Test Suite)

Pengujian dilakukan menggunakan framework PHPUnit pada lingkungan Laravel testing berbasis SQLite in-memory:

| File Pengujian | Kasus Uji | Asersi | Hasil |
|---|---|---|---|
| `tests/Feature/StoreHolidayTest.php` | 13 Skenario Lengkap | 42 | **100% Passed (OK)** |
| `tests/Feature/CheckoutTest.php` | 23 Skenario Transaksi | 90 | **100% Passed (OK)** |
| `tests/Feature/AdminOrderListTest.php` | 4 Skenario Tab Pesanan | 25 | **100% Passed (OK)** |
| `tests/Feature/CatalogTest.php` | 14 Skenario Katalog & Beranda | 99 | **100% Passed (OK)** |

**Daftar Skenario `StoreHolidayTest.php`:**
1. `test_public_user_can_get_store_status_when_store_is_open`: Respon status toko buka untuk publik.
2. `test_public_user_can_get_store_status_when_store_is_holiday`: Respon status toko libur beserta pesan untuk publik.
3. `test_unauthenticated_user_cannot_access_admin_holiday_endpoints`: Penolakan HTTP 401 tanpa token.
4. `test_regular_customer_cannot_access_admin_holiday_endpoints`: Penolakan HTTP 403 untuk akun role pembeli.
5. `test_admin_can_view_holiday_settings_and_active_orders_summary`: Pengambilan konfigurasi dan metrik pesanan aktif.
6. `test_admin_can_update_holiday_settings_to_holiday_mode`: Pembaruan status toko libur dan invalidasi cache.
7. `test_admin_can_update_holiday_settings_with_schedule`: Penjadwalan rentang tanggal libur.
8. `test_admin_cannot_set_invalid_holiday_schedule`: Validasi kegagalan rentang tanggal tidak logis (HTTP 422).
9. `test_admin_can_toggle_holiday_mode_with_one_action`: Toggle cepat status buka/libur dalam satu request.
10. `test_customer_cannot_checkout_when_store_is_on_holiday`: Proteksi blokir checkout saat toko libur (HTTP 422, `STORE_ON_HOLIDAY`, pesanan nihil, keranjang utuh).
11. `test_customer_can_checkout_when_store_is_open`: Alur checkout normal saat toko berstatus buka (HTTP 201).
12. `test_shipping_cost_calculation_reflects_holiday_delay`: Transparansi ongkos kirim dan penambahan buffer estimasi pengiriman (+2 hari).
13. `test_home_api_reflects_holiday_status`: Sinkronisasi status libur pada respon API Beranda (`GET /api/home`).
