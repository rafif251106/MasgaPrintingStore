# Masga Print Store - Backend REST API

Backend REST API untuk platform e-commerce UMKM **Masga Printing** yang melayani transaksi stiker custom. Repositori ini berfungsi murni sebagai API backend untuk melayani aplikasi client.

---

## Dokumentasi API

Dokumentasi interaktif REST API yang telah diimplementasikan dapat diakses melalui:
- **URL:** `http://127.0.0.1:8000/api-documentation.html`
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
