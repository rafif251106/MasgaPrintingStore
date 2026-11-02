# Masga Print Store

Aplikasi e-commerce untuk UMKM **Masga Printing** yang menjual produk stiker custom. Aplikasi ini dibuat agar penjual dapat mengelola produk, pesanan, dan stok secara terorganisir tanpa bergantung sepenuhnya pada marketplace dan tanpa proses administrasi manual.

## Deskripsi Aplikasi

Masga Print Store memungkinkan pembeli menjelajahi katalog tanpa login, memilih varian ukuran serta jenis desain (template atau custom), mengunggah file desain sendiri, memasukkan produk ke keranjang, dan melakukan checkout. Ongkos kirim dihitung otomatis berdasarkan alamat tujuan, berat, dan ukuran paket. Pembayaran dilakukan melalui QRIS atau virtual account, lalu status pesanan dapat dipantau hingga selesai.

Penjual (admin) memiliki panel terpisah untuk mengelola produk, varian, stok, pesanan, aturan diskon otomatis, mode toko libur, peringatan stok menipis, serta melihat dashboard penjualan dan data pelanggan.

### Fitur Utama

- Autentikasi pembeli (manual dan Google) serta login admin terpisah
- Katalog dan detail produk dengan varian ukuran dan harga
- Pilihan desain template atau unggah desain custom
- Keranjang belanja dan checkout dengan catatan pesanan
- Perhitungan ongkos kirim otomatis
- Pembayaran QRIS dan virtual account (sandbox)
- Riwayat dan detail pesanan dengan 5 status: Belum Bayar, Dikemas, Dikirim, Selesai, Dibatalkan
- Pembatalan pesanan sebelum dibayar dan auto-cancel setelah batas waktu
- Notifikasi email perubahan status pesanan dan pesanan masuk
- Panel admin untuk produk, pesanan, pengiriman, dan pelanggan
- Fitur toko libur
- Rule-based system: peringatan stok menipis dan diskon otomatis
- Dashboard penjualan

## Teknologi

- Laravel 13
- PHP 8.3+
- MySQL (default)
- Vite
- Node.js dan npm

## Struktur Database

Schema database terdiri atas 18 tabel yang dibuat melalui migration Laravel di `database/migrations`. Database `masga_printing` sudah terbuat di MySQL; migrasi menambahkan tabel-tabel berikut:

- `users`, `addresses`, `categories`, `products`, `product_variants`, `design_templates`, `design_files`
- `carts`, `cart_items`, `orders`, `order_items`, `payments`, `shipments`, `order_status_logs`
- `discount_rules`, `stock_alerts`, `notifications`, `store_settings`

Relasi antar tabel mengikuti ERD proyek, termasuk foreign key, unique constraint, dan enum sesuai ERD.

## Cara Menjalankan

### 1. Persiapan

```bash
git clone https://github.com/rafif251106/Masga-Print.git
cd Masga-Print/be-masga
composer install
copy .env.example .env
php artisan key:generate
```

### 2. Konfigurasi Database

Default proyek menggunakan **MySQL**. Pastikan MySQL server sudah aktif (misalnya Laragon, XAMPP, atau MySQL sendiri). Database `masga_printing` sudah siap digunakan; migrasi menambahkan tabel-tabel di atas.

Jika koneksi MySQL menggunakan pengguna lain atau password, sesuaikan variabel di `.env`:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=masga_printing
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Migrasi dan Seeder

```bash
php artisan migrate --seed
```

Untuk mereset seluruh tabel dan mengisi ulang data contoh:

```bash
php artisan migrate:fresh --seed
```

### 4. Menjalankan Aplikasi

```bash
npm install
npm run dev
```

Di terminal terpisah:

```bash
php artisan serve
```

Aplikasi dapat diakses melalui `http://127.0.0.1:8000`.

Untuk build produksi:

```bash
npm run build
```

### Catatan Optional — SQLite (jika sangat butuh)

Jika menginginkan menggunakan SQLite sebagai fallback, aktifkan ekstensi `pdo_sqlite` di `php.ini` (hapus tanda `;` pada `extension=pdo_sqlite`) dan atur `.env` kembali:

```env
DB_CONNECTION=sqlite
```

Lalu jalankan:

```bash
php artisan migrate
```

Catatan: mode default adalah MySQL; SQLite hanya untuk kebutuhan spesifik.

## Perintah Berguna

```bash
php artisan migrate:status
php artisan migrate:rollback
php artisan db:seed
php artisan test
vendor\bin\pint --test
```

