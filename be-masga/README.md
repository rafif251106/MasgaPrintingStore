# Masga Print Store - Backend REST API

Backend REST API untuk platform e-commerce UMKM **Masga Printing** yang melayani transaksi stiker custom. Repositori ini berfungsi murni sebagai API backend untuk melayani aplikasi client.

---

## Dokumentasi API

Dokumentasi interaktif REST API yang telah diimplementasikan dapat diakses melalui:
- **URL:** `http://127.0.0.1:8000/api-documentation.html`
- **Web Tester UI:** `http://127.0.0.1:8000/test-ui.html` (Testing interaktif via browser)
- **File:** `public/api-documentation.html`

Memuat spesifikasi endpoint, parameter input, format payload JSON, serta contoh response sukses dan error.

---

## Fitur yang Telah Diimplementasikan

Saat ini backend telah mengimplementasikan modul autentikasi dasar dan skema database lengkap:

### 1. Autentikasi Pengguna (API)
- **Registrasi Pembeli** (`POST /api/register`): Validasi nama, email unik, password terenkripsi, dan nomor telepon opsional.
- **Login Pembeli** (`POST /api/login`): Verifikasi kredensial email & password serta penerbitan token autentikasi.
- **Login Admin** (`POST /api/admin/login`): Autentikasi khusus akun admin (role `penjual`) dengan token ber-ability `admin`. Akun pembeli ditolak (403).
- **Logout Pengguna** (`POST /api/logout`): Invalidation/keluar dari sesi aktif.
- **Profil Pengguna** (`GET /api/user`): Mengambil data profil pengguna yang terautentikasi via Bearer Token.

### 2. Skema Database & Migrasi
Seluruh skema database (18 tabel sesuai ERD + personal access tokens) telah dibuat file migrasinya di `database/migrations`:
- `users`, `addresses`, `personal_access_tokens`
- `categories`, `products`, `product_variants`, `design_templates`, `design_files`
- `carts`, `cart_items`, `orders`, `order_items`, `order_status_logs`
- `shipments`, `payments`
- `discount_rules`, `stock_alerts`, `notifications`, `store_settings`

### 3. Profil Pengguna & Verifikasi Email (API)
- **Lihat Profil** (`GET /api/profile`): Mengambil profil lengkap user (nama, email, no. telepon, role, auth provider, status verifikasi email, url foto profil, dan jumlah alamat tersimpan).
- **Perbarui Profil** (`PUT /api/profile`): Memperbarui nama dan nomor telepon pengguna dengan pembersihan sanitasi anti-XSS.
- **Unggah Foto Profil** (`POST /api/profile/photo`): Mengunggah foto profil (JPG/JPEG/PNG/WEBP, maks 2MB, resolusi 50x50 s/d 2000x2000 px) serta otomatis menghapus foto profil lama dari storage.
- **Hapus Foto Profil** (`DELETE /api/profile/photo`): Menghapus file foto profil dari disk penyimpanan dan mengosongkan path pada database.
- **Kirim Email Verifikasi** (`POST /api/profile/send-verification`): Menghasilkan token verifikasi email (64 karakter hex) untuk verifikasi akun pengguna.
- **Verifikasi Email** (`POST /api/profile/verify-email`): Memvalidasi token verifikasi menggunakan `hash_equals` dan memperbarui `email_verified_at`.

### 4. Manajemen Alamat Pengiriman Pembeli (API)
- **Daftar Alamat** (`GET /api/addresses`): Mengambil semua alamat tersimpan milik user (alamat default diposisikan teratas).
- **Tambah Alamat** (`POST /api/addresses`): Menambahkan alamat baru. Alamat pertama otomatis menjadi default; bila diset default, otomatis melepaskan default pada alamat lama via database transaction.
- **Detail Alamat** (`GET /api/addresses/{id}`): Mengambil detail data alamat tertentu dengan validasi hak akses kepemilikan (404 jika bukan milik user).
- **Perbarui Alamat** (`PUT /api/addresses/{id}`): Memperbarui data alamat dengan sanitasi input anti-XSS.
- **Hapus Alamat** (`DELETE /api/addresses/{id}`): Menghapus alamat. Jika alamat default dihapus, alamat berikutnya otomatis dipromosikan sebagai default.
- **Set Alamat Default** (`PATCH /api/addresses/{id}/set-default`): Menetapkan alamat tertentu sebagai alamat pengiriman utama.

---

## Teknologi

- **Framework:** Laravel 13 (API Mode)
- **Bahasa:** PHP 8.3+
- **Database:** MySQL
- **Autentikasi:** Token-based API Authentication
- **Dokumentasi:** Standalone HTML (`public/api-documentation.html`)

---

## Cara Menjalankan

### 1. Instalasi Dependensi
```bash
composer install
```

### 2. Konfigurasi Environment
Salin file konfigurasi environment dan generate application key:
```bash
copy .env.example .env
php artisan key:generate
```

Sesuaikan pengaturan database di `.env` jika diperlukan:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=masga_printing
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Migrasi Database
Jalankan migrasi untuk membuat tabel:
```bash
php artisan migrate
```

Akun admin (role `penjual`) otomatis dibuat saat migrasi berdasarkan nilai env
`ADMIN_NAME`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD`:
```env
ADMIN_NAME="Admin Masga Printing"
ADMIN_EMAIL=admin@masgaprinting.test
ADMIN_PASSWORD=admin12345
```
Ubah nilai tersebut di `.env` sebelum menjalankan `php artisan migrate` jika ingin
menggunakan kredensial admin yang berbeda. Jika migrasi sudah pernah dijalankan,
buat ulang database (`php artisan migrate:fresh`) atau update akun admin secara manual.

### 4. Menjalankan Server
```bash
php artisan serve
```
- Server API: `http://127.0.0.1:8000`
- Dokumentasi API: `http://127.0.0.1:8000/api-documentation.html`

### 5. Menjalankan Pengujian (Testing)
```bash
php artisan test
```
