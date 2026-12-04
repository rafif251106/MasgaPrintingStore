# Masga Print Store - Backend REST API

Backend REST API untuk platform e-commerce UMKM **Masga Printing** yang melayani transaksi stiker custom. Repositori ini berfungsi murni sebagai API backend untuk melayani aplikasi client.

---

## Dokumentasi API

Dokumentasi REST API dihasilkan secara otomatis oleh **[Scramble](https://scramble.dedoc.co/)** (OpenAPI 3.1) dan tidak lagi ditulis secara manual. Akses dokumentasi interaktif melalui:

- **UI Dokumentasi:** `http://127.0.0.1:8000/docs/api`
- **OpenAPI JSON:** `http://127.0.0.1:8000/docs/api.json`
- **File spesifikasi:** `public/api.json` (dihasilkan dengan `php artisan scramble:export`)

Dokumentasi selalu sinkron dengan kode karena di-generate otomatis dari route, form request (validasi), dan return type controller.

Untuk memperbarui spesifikasi setelah perubahan endpoint: 
```bash
php artisan scramble:export
```

---

## Fitur yang Telah Diimplementasikan

Saat ini backend telah mengimplementasikan modul autentikasi dasar dan skema database lengkap:

### 1. Autentikasi Pengguna (API)
- **Registrasi Pembeli** (`POST /api/register`): Validasi nama, email unik, password terenkripsi, dan nomor telepon opsional.
- **Login Pembeli** (`POST /api/login`): Verifikasi kredensial email & password serta penerbitan token autentikasi.
- **Login/Daftar Google** (`POST /api/auth/google`): Memverifikasi ID token Google di backend, menghubungkan akun dengan email terverifikasi, lalu membuat akun pembeli bila belum ada.
- **Login Admin** (`POST /api/admin/login`): Autentikasi khusus akun admin (role `penjual`) dengan token ber-ability `admin`. Akun pembeli ditolak (403).
- **Logout Pengguna** (`POST /api/logout`): Invalidation/keluar dari sesi aktif.
- **Profil Pengguna** (`GET /api/user`): Mengambil data profil pengguna yang terautentikasi via Bearer Token.

Untuk Google Login, gunakan OAuth Client ID tipe Web yang sama pada `GOOGLE_CLIENT_ID` di `.env` backend dan `NEXT_PUBLIC_GOOGLE_CLIENT_ID` di `fe-masga/.env.local`. Tambahkan origin frontend (contoh `http://localhost:3000`) pada Authorized JavaScript origins di Google Cloud Console. Backend memverifikasi tanda tangan, audience, expiry, dan issuer ID token sebelum menerbitkan Sanctum token.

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
- **Unggah Foto Profil** (`POST /api/profile/photo`): Mengunggah foto profil (JPG/JPEG/PNG/WEBP, maks 2MB, resolusi 50x50 s/d 2000x2000 px) ke Cloudinary dan menyimpan URL foto.
- **Hapus Foto Profil** (`DELETE /api/profile/photo`): Menghapus foto profil dari Cloudinary dan mengosongkan URL pada database.

Tambahkan kredensial Cloudinary ke `.env` backend (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, dan `CLOUDINARY_API_SECRET`). Endpoint foto tetap menerima multipart form-data dengan field `photo`; respons dan `GET /api/profile` mengembalikan URL HTTPS Cloudinary pada `profile_photo_url`.
- **Kirim Email Verifikasi** (`POST /api/profile/send-verification`): Menghasilkan token verifikasi email (64 karakter hex) untuk verifikasi akun pengguna.
- **Verifikasi Email** (`POST /api/profile/verify-email`): Memvalidasi token verifikasi menggunakan `hash_equals` dan memperbarui `email_verified_at`.

### 4. Manajemen Alamat Pengiriman Pembeli (API)
- **Daftar Alamat** (`GET /api/addresses`): Mengambil semua alamat tersimpan milik user (alamat default diposisikan teratas).
- **Tambah Alamat** (`POST /api/addresses`): Menambahkan alamat baru. Alamat pertama otomatis menjadi default; bila diset default, otomatis melepaskan default pada alamat lama via database transaction.
- **Detail Alamat** (`GET /api/addresses/{id}`): Mengambil detail data alamat tertentu dengan validasi hak akses kepemilikan (404 jika bukan milik user).
- **Perbarui Alamat** (`PUT /api/addresses/{id}`): Memperbarui data alamat dengan sanitasi input anti-XSS.
- **Hapus Alamat** (`DELETE /api/addresses/{id}`): Menghapus alamat. Jika alamat default dihapus, alamat berikutnya otomatis dipromosikan sebagai default.
- **Set Alamat Default** (`PATCH /api/addresses/{id}/set-default`): Menetapkan alamat tertentu sebagai alamat pengiriman utama.

### 5. Katalog Produk & Unggah Desain Custom (API)
- **Detail Produk** (`GET /api/products/{id}`): Menampilkan produk aktif, varian ukuran beserta harga, template desain aktif, jenis desain yang tersedia, aturan unggah desain custom, dan produk terkait.
- **Unggah File Desain** (`POST /api/design-files`): Mengunggah file desain custom JPG, JPEG, PNG, atau PDF maksimal 10 MB ke Cloudinary atau storage publik lokal.
- **Detail File Desain** (`GET /api/design-files/{id}`): Mengambil metadata file desain milik pengguna yang sedang login.
- **Hapus File Desain** (`DELETE /api/design-files/{id}`): Menghapus file desain yang belum dipakai keranjang atau pesanan.

---

## Teknologi

- **Framework:** Laravel 13 (API Mode)
- **Bahasa:** PHP 8.3+
- **Database:** MySQL
- **Autentikasi:** Token-based API Authentication
- **Dokumentasi:** Scramble (OpenAPI 3.1, otomatis) — `http://127.0.0.1:8000/docs/api`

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

### 3. Migrasi & Seeding Database
Jalankan migrasi untuk membuat tabel sesuai ERD:
```bash
php artisan migrate
```

**Penting: Isi data awal ke database dari seeder:**
```bash
php artisan db:seed
# atau sekaligus dengan migrasi:
php artisan migrate:fresh --seed
```

Data yang tersimpan:
- **6 Kategori**: Stiker Die Cut, Stiker Label, Stiker Vinyl, Label Kemasan, Stiker Hologram, Stiker Transparan
- **6 Produk**: Setiap produk punya relasi ke kategori beserta deskripsi dan status aktif

### 4. Menjalankan Server
```bash
php artisan serve
```
- Server API: `http://127.0.0.1:8000`
- Endpoint Katalog: `GET http://127.0.0.1:8000/api/products`
- Endpoint Detail Produk: `GET http://127.0.0.1:8000/api/products/{id}`

### 5. Menjalankan Frontend
```bash
# di folder fe-masga
npm install
npm run dev
```
- Frontend akan otomatis mengambil data dari backend API
- Data produk muncul dari database, bukan mock static

### 6. Menjalankan Pengujian (Testing)
```bash
php artisan test
```

## PPL-02-02-18: Mengembangkan Backend API Profil & Alamat Pembeli

Modul backend API untuk pengelolaan profil pengguna, foto profil, simulasi verifikasi email, dan manajemen alamat pengiriman pembeli.

### Ringkasan Perubahan dari Versi Sebelumnya

#### 1. Migrasi Database Baru
- `database/migrations/2026_11_04_000001_add_profile_fields_to_users_table.php`:
  - Menambahkan kolom `profile_photo_path` (`VARCHAR(2048)`, nullable).
  - Menambahkan kolom `email_verified_at` (`TIMESTAMP`, nullable).
  - Menambahkan kolom `email_verification_token` (`VARCHAR(100)`, nullable).
- `database/migrations/2026_11_04_000002_add_timestamps_to_addresses_table.php`:
  - Menambahkan kolom `sub_district` (`VARCHAR(80)`, nullable) ke tabel `addresses`.
  - Menambahkan kolom timestamps (`created_at`, `updated_at`).

#### 2. Model & Factory
- **`app/Models/User.php`**:
  - Penambahan atribut fillable (`profile_photo_path`, `email_verified_at`, `email_verification_token`).
  - Penambahan atribut hidden (`email_verification_token`).
  - Casting `email_verified_at => datetime`.
  - Relasi `addresses(): HasMany` ke model `Address`.
  - Helper method: `defaultAddress()` dan `isEmailVerified(): bool`.
- **`app/Models/Address.php`**:
  - Model baru untuk tabel `addresses` lengkap dengan fillable, casting (`is_default => boolean`, `latitude => float`, `longitude => float`), dan relasi `belongsTo(User::class)`.
- **`database/factories/UserFactory.php`**:
  - Inisialisasi field baru, normalisasi nomor telepon format Indonesia (`08...`), dan state method `unverified()`.
- **`database/factories/AddressFactory.php`**:
  - Factory baru penyedia dummy data alamat Indonesia lengkap dengan koordinat dan kecamatan.

#### 3. Form Requests (Validasi & Sanitasi XSS)
- **`app/Http/Requests/StoreAddressRequest.php`**: Validasi pembuatan alamat baru (label, nama penerima, nomor HP format Indonesia, kode pos 5 digit, koordinat GPS).
- **`app/Http/Requests/UpdateAddressRequest.php`**: Validasi pembaruan alamat dengan aturan opsional (`sometimes`).
- **`app/Http/Requests/UpdateProfileRequest.php`**: Validasi nama & nomor telepon, dilengkapi sanitasi anti-XSS (`strip_tags`).
- **`app/Http/Requests/UploadPhotoRequest.php`**: Validasi unggah foto (JPEG/PNG/JPG/WEBP, max 2MB, dimensi 50x50 hingga 2000x2000 px).
- **`app/Http/Requests/VerifyEmailRequest.php`**: Validasi token verifikasi (string 64 karakter hex).

#### 4. Controller & Endpoint API Baru (`routes/api.php`)
- **`app/Http/Controllers/ProfileController.php`**:
  - `GET /api/profile` - Menampilkan profil user terotentikasi.
  - `PUT /api/profile` - Memperbarui nama dan nomor HP dengan sanitasi anti-XSS.
  - `POST /api/profile/photo` - Mengunggah / mengganti foto profil ke Cloudinary.
  - `DELETE /api/profile/photo` - Menghapus foto profil dari Cloudinary dan database.
  - `POST /api/profile/send-verification` - Mengirim (generate) token verifikasi email (64-char hex).
  - `POST /api/profile/verify-email` - Memverifikasi email menggunakan token (`hash_equals`).
- **`app/Http/Controllers/AddressController.php`**:
  - `GET /api/addresses` - Menampilkan daftar alamat pengguna (default di urutan teratas).
  - `POST /api/addresses` - Menambahkan alamat baru (auto-default jika alamat pertama, auto-unmark default lama jika alamat baru dijadikan default).
  - `GET /api/addresses/{id}` - Menampilkan detail alamat milik pengguna (proteksi akses data orang lain 404).
  - `PUT /api/addresses/{id}` - Memperbarui data alamat.
  - `DELETE /api/addresses/{id}` - Menghapus alamat (jika default dihapus, mempromosikan alamat berikutnya sebagai default).
  - `PATCH /api/addresses/{id}/set-default` - Menjadikan alamat sebagai alamat utama secara atomik via DB Transaction.

#### 5. Pengujian Otomatis (Testing)
- **`tests/Feature/ProfileTest.php`**: 12 skenario pengujian endpoint profil, sanitasi XSS, validasi file, dan token verifikasi.
- **`tests/Feature/AddressTest.php`**: 16 skenario pengujian CRUD alamat, isolasi antar-pengguna, validasi koordinat GPS, dan logika default address.
- **Hasil Pengujian**: 37 tests, 124 assertions, **0 errors, 0 failures (100% Passed)**.

---

## PPL-06-02: Mengembangkan Backend & API Kelola Produk (Admin)

Modul backend API untuk pengelolaan produk, varian ukuran, template desain, dan kategori oleh admin (role `penjual`).

### Ringkasan Perubahan

#### 1. Middleware & Otorisasi
- **`app/Http/Middleware/EnsureUserIsAdmin.php`**: Memastikan pengguna terautentikasi memiliki role `penjual`. Pengguna lain mendapat `403`.
- **`bootstrap/app.php`**: Alias middleware `admin` didaftarkan dan digunakan bersama `auth:sanctum`.

#### 2. Form Requests
- **Produk**: `StoreProductRequest`, `UpdateProductRequest`.
- **Varian**: `StoreProductVariantRequest`, `UpdateProductVariantRequest`, `UpdateVariantStockRequest`.
- **Template desain**: `StoreDesignTemplateRequest`, `UpdateDesignTemplateRequest`.
- **Kategori**: `StoreCategoryRequest`, `UpdateCategoryRequest`.
- **Gambar produk**: `UploadProductImageRequest` (JPEG/PNG/JPG/WEBP, maks 3MB, dimensi 50x50 s.d. 4000x4000 px).

#### 3. Controller & Endpoint API Baru (`routes/api.php`)
Semua endpoint di bawah ini memerlukan Bearer token admin dan role `penjual`.

- **`app/Http/Controllers/Admin/ProductController.php`**:
  - `GET /api/admin/products` - Daftar seluruh produk (termasuk nonaktif) dengan pencarian, filter, sort, dan pagination.
  - `GET /api/admin/products/stats` - Statistik produk untuk dashboard.
  - `POST /api/admin/products` - Membuat produk beserta varian dan template desain.
  - `GET /api/admin/products/{id}` - Detail lengkap produk untuk admin.
  - `PUT/PATCH /api/admin/products/{id}` - Memperbarui produk dan menyinkronkan varian/template.
  - `DELETE /api/admin/products/{id}` - Menghapus produk yang belum dipakai transaksi.
  - `PATCH /api/admin/products/{id}/toggle-active` - Mengaktifkan/menonaktifkan produk.
  - `POST /api/admin/products/{id}/image` - Unggah/ganti gambar utama produk.
  - `DELETE /api/admin/products/{id}/image` - Hapus gambar utama produk.
  - `POST /api/admin/products/{id}/variants` - Tambah varian.
  - `PUT/PATCH /api/admin/products/{id}/variants/{variantId}` - Perbarui varian.
  - `DELETE /api/admin/products/{id}/variants/{variantId}` - Hapus varian yang belum dipakai.
  - `PATCH /api/admin/products/{id}/variants/{variantId}/stock` - Perbarui stok varian.
  - `POST /api/admin/products/{id}/design-templates` - Tambah template desain.
  - `PUT/PATCH /api/admin/products/{id}/design-templates/{templateId}` - Perbarui template desain.
  - `DELETE /api/admin/products/{id}/design-templates/{templateId}` - Hapus atau nonaktifkan template desain.
- **`app/Http/Controllers/Admin/CategoryController.php`**:
  - `GET /api/admin/categories` - Daftar kategori beserta jumlah produk.
  - `POST /api/admin/categories` - Tambah kategori dengan slug otomatis.
  - `PUT/PATCH /api/admin/categories/{id}` - Perbarui kategori.
  - `DELETE /api/admin/categories/{id}` - Hapus kategori kosong.

#### 4. Presenter & Layanan Pendukung
- **`app/Support/AdminProductPresenter.php`**: Menyajikan data produk admin lengkap dengan `cost_price`, margin, seluruh varian, template, aturan diskon, `price_min`, `price_max`, `total_stock`, `variants_count`, dan `has_low_stock`.
- **`app/Services/ImageStorageService.php`**: Unggah/hapus gambar ke Cloudinary dengan fallback ke disk publik lokal.

#### 5. Dokumentasi API
- Dokumentasi admin otomatis via Scramble (`/docs/api`): 20 endpoint admin (total 42 endpoint) beserta parameter, contoh request, dan contoh response.

#### 6. Pengujian Otomatis (Testing)
- **`tests/Feature/AdminProductManagementTest.php`**: 13 skenario pengujian produk, varian, template, statistik, filter, sort, serta proteksi penghapusan data yang sudah dipakai transaksi.
- **`tests/Feature/AdminCategoryManagementTest.php`**: 6 skenario pengujian kategori, slug otomatis, validasi unik, dan proteksi penghapusan.
- **Hasil Pengujian**: 69 tests, 323 assertions, **0 errors, 0 failures (100% Passed)**.

---

## PPL-05-02: Mengembangkan Backend & API Detail Produk, Varian & Unggah Desain

Modul backend API untuk menampilkan detail produk beserta varian dan aturan desain, serta mengelola unggahan file desain custom milik pembeli.

### Ringkasan Perubahan

#### 1. Detail Produk & Aturan Desain
- **`app/Support/ProductPresenter.php`**: Respons `GET /api/products/{id}` kini menyertakan `design_upload` berisi `allowed_file_types` (`jpg`, `jpeg`, `png`, `pdf`), `max_file_size_kb` (`10240`), dan `max_file_size_label` (`10 MB`).
- `design_types`, daftar `design_templates`, varian aktif beserta harga, serta `related_products` tetap tersedia pada respons detail produk.

#### 2. Model & Form Request
- **`app/Models/DesignFile.php`**: Model metadata file desain dengan relasi `user()`.
- **`app/Models/User.php`**: Relasi `designFiles()`.
- **`app/Http/Requests/UploadDesignFileRequest.php`**: Validasi file wajib, format JPG/JPEG/PNG/PDF, dan ukuran maksimal 10 MB dengan pesan berbahasa Indonesia.
- Tidak diperlukan migrasi baru karena tabel `design_files` sudah tersedia.

#### 3. Controller, Service & Endpoint API Baru (`routes/api.php`)
Semua endpoint memerlukan Bearer token pembeli melalui middleware `auth:sanctum`.
- **`app/Http/Controllers/DesignFileController.php`**:
  - `POST /api/design-files` - Unggah file desain custom dan simpan metadata.
  - `GET /api/design-files/{id}` - Detail metadata file desain milik pengguna.
  - `DELETE /api/design-files/{id}` - Hapus file desain yang belum dipakai; file yang sudah dipakai keranjang atau pesanan dilindungi dengan `409 Conflict`.
- **`app/Services/DesignFileStorageService.php`**: Unggah/hapus file ke Cloudinary (PDF menggunakan resource type `raw`, gambar menggunakan `image`) dengan fallback ke disk publik lokal.
- File milik pengguna lain tidak dapat dilihat atau dihapus dan direspons `404`.

#### 4. Dokumentasi API
- Dokumentasi otomatis via Scramble (`/docs/api`): 3 endpoint unggah desain (total 45 endpoint) beserta parameter, daftar endpoint, dan contoh respons detail produk dengan `design_upload`.

#### 5. Pengujian Otomatis (Testing)
- **`tests/Feature/DesignFileTest.php`**: 9 skenario pengujian unggah PNG/PDF, validasi format dan ukuran, kepemilikan file, penghapusan, serta proteksi file yang dipakai keranjang.
- **`tests/Feature/CatalogTest.php`**: Menambahkan pengujian harga varian dan aturan unggah desain custom pada detail produk.
- **Hasil Pengujian**: 79 tests, 374 assertions, **0 errors, 0 failures (100% Passed)**.


---

## Spesifikasi Arsitektur: Automatic Discount Engine

Dokumen spesifikasi teknis lengkap untuk **High-Throughput Automatic Discount Engine** tersedia di:
- **Dokumen Desain Sistem:** [`docs/AUTOMATIC_DISCOUNT_ENGINE_SPEC.md`](../docs/AUTOMATIC_DISCOUNT_ENGINE_SPEC.md)

### Ringkasan Endpoint API Engine Diskon

#### 1. Modul Publik & Keranjang Belanja (Customer API)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/discounts/evaluate-cart` | Bearer Token | Evaluasi diskon terbaik (Best-Price) secara otomatis pada keranjang belanja |
| `POST` | `/api/v1/discounts/validate-coupon` | Bearer Token | Cek validitas kupon spesifik terhadap keranjang belanja aktif |
| `GET`  | `/api/v1/discounts/active-promotions`| Public / Optional | Menampilkan katalog promosi aktif yang sedang berlangsung |
| `POST` | `/api/v1/discounts/reserve-quota` | Bearer Token | Mengunci kuota diskon (lease 15 menit) saat pembuatan checkout pesanan |

#### 2. Modul Manajemen Promosi Admin (Admin API)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET`    | `/api/v1/admin/promotions` | Admin Bearer | Daftar seluruh promosi dengan filter status, tipe, dan pagination |
| `POST`   | `/api/v1/admin/promotions` | Admin Bearer | Buat promosi baru beserta dynamic conditions dan tiering rules |
| `GET`    | `/api/v1/admin/promotions/{id}` | Admin Bearer | Detail konfigurasi dan statistik promosi |
| `PUT`    | `/api/v1/admin/promotions/{id}` | Admin Bearer | Update konfigurasi promosi dan sinkronisasi cache Redis |
| `PATCH`  | `/api/v1/admin/promotions/{id}/toggle-status` | Admin Bearer | Toggle status aktif/non-aktif promosi instan |
| `DELETE` | `/api/v1/admin/promotions/{id}` | Admin Bearer | Soft delete promosi dan evict dari in-memory cache |
| `GET`    | `/api/v1/admin/promotions/{id}/usage-report` | Admin Bearer | Laporan analitik penggunaan, conversion, dan total subsidi promo |


---

## PPL-18-02: Mengembangkan Backend & API Diskon Otomatis

Modul backend API untuk pengelolaan aturan diskon otomatis (*Discount Rules*) per produk oleh admin/penjual, serta kalkulasi otomatis diskon keranjang belanja dan checkout dengan prinsip *Best-Price Guarantee*.

Pada `POST /api/checkout`, alamat pengiriman dipilih memakai `address_id` dari `GET /api/addresses`. Nama penerima, nomor telepon, dan detail alamat disalin dari alamat tersimpan milik pengguna sehingga tidak perlu dikirim ulang di payload checkout. Field checkout lainnya mencakup `courier`, `service`, `payment_method`, serta `payment_bank` (opsional), dan `note` (opsional).

### Ringkasan Implementasi

#### 1. Core Logic & Service Diskon Otomatis
- **`app/Services/DiscountService.php`**:
  - `calculateForVariant(ProductVariant $variant, int $quantity)`: Evaluasi otomatis seluruh aturan diskon aktif pada produk (`min_quantity` & `min_order_amount`), mendukung diskon bertipe persentase (`percentage`) dan potongan nominal tetap (`fixed`).
  - **Prinsip Best-Price**: Jika terdapat lebih dari 1 aturan yang terpenuhi, sistem otomatis memilih aturan dengan nominal penghematan terbesar bagi pembeli.
  - `calculateCart(Cart $cart)`: Menghitung rincian diskon per baris item serta kalkulasi agregat keranjang belanja (`subtotal`, `discount_total`, `grand_total`).

#### 2. Integrasi Keranjang & Checkout
- **`app/Http/Controllers/CartController.php`**:
  - Endpoint `GET /api/cart` otomatis menyertakan kalkulasi diskon per item (`pricing`) dan ringkasan subtotal, potongan diskon, serta grand total keranjang belanja.
- **`app/Http/Controllers/CheckoutController.php`**:
  - Endpoint `POST /api/checkout` otomatis memotong nilai `discount_total` pada `orders` serta mencatat `discount_amount` pada masing-masing item di `order_items`.
- **`app/Support/ProductPresenter.php` & `app/Http/Controllers/ProductController.php`**:
  - Endpoint `GET /api/products/{id}` menyertakan daftar aturan diskon aktif produk (`discount_rules`) sehingga frontend dapat menampilkan harga coret dan badge promo otomatis.

#### 3. Endpoint Manajemen Aturan Diskon Admin (`routes/api.php`)
Memerlukan Bearer token admin (`auth:sanctum` + role `penjual`):
- `GET /api/admin/products/{productId}/discount-rules` - Menampilkan daftar aturan diskon suatu produk.
- `POST /api/admin/products/{productId}/discount-rules` - Membuat aturan diskon baru untuk produk.
- `GET /api/admin/discount-rules/{id}` - Menampilkan detail satu aturan diskon.
- `PUT/PATCH /api/admin/discount-rules/{id}` - Memperbarui nama, syarat kondisi, dan nilai diskon.
- `DELETE /api/admin/discount-rules/{id}` - Menghapus aturan diskon.
- `PATCH /api/admin/discount-rules/{id}/toggle-active` - Mengaktifkan/menonaktifkan aturan diskon.

#### 4. Pengujian Otomatis (Testing)
- **`tests/Feature/DiscountRuleTest.php`**: 8 skenario pengujian komprehensif (proteksi hak akses guest & buyer, validasi persentase > 100%, CRUD admin, toggle active, evaluasi kondisi kuantitas & nominal belanja, penentuan diskon terbaik / best-price, respons keranjang belanja dengan diskon otomatis, dan pemotongan total pada pesanan checkout).
- **`tests/Feature/DiscountAdvancedTest.php`**: 5 skenario pengujian lanjutan (validitas rentang waktu promo `starts_at`/`ends_at`, kuota flash sale `max_uses`/`used_count`, validasi & kalkulasi kode promo `POST /api/promo-codes/validate`, CRUD lengkap kode promo admin, dan audit trail riwayat penggunaan diskon `discount_usage_logs`).
- **Hasil Pengujian Keseluruhan**: 159 tests, 680 assertions, **0 errors, 0 failures (100% Passed)**.

---

## PPL-18-03: Implementasi Advanced Discount Engine & Race-Condition Safe

Implementasi perluasan arsitektur basis data dan mesin kalkulasi diskon otomatis:
1. **Schema Enhancements**:
   - Kolom `starts_at`, `ends_at`, `max_uses`, `used_count`, dan `priority` pada `discount_rules`.
   - Tabel audit trail `discount_usage_logs` mencatat order, user, rule, dan nominal penghematan.
   - Tabel kupon `promo_codes` dengan atomic update `redeem()`.
2. **High-Performance & Concurrency**:
   - Atomic update `DB::table('discount_rules')->where('used_count < max_uses')->increment('used_count')` untuk flash sale aman tanpa race condition.
   - In-memory/File Cache dengan key `discount_rules:{productId}` (TTL 5 menit) dan auto-invalidation saat perubahan admin.
   - Pencatatan otomatis ke `discount_usage_logs` saat checkout berhasil (`CheckoutController@store`).
3. **Endpoint Baru**:
   - `POST /api/promo-codes/validate`: Validasi kode promo pembeli secara real-time.
   - `GET /api/admin/discount-rules/{id}/usage-logs`: Riwayat pemakaian diskon dengan pagination.
   - `GET|POST|PUT|DELETE|PATCH /api/admin/promo-codes`: Pengelolaan kupon diskon promo admin.

---

## PPL-19-01: Backend & API Auto-Cancel Pesanan (Automated Order Cancellation)

Implementasi komprehensif sistem pembatalan otomatis (*Auto-Cancel Engine*) pada platform e-commerce Masga Printing Store:

1. **Order Cancellation Service (`app/Services/OrderCancellationService.php`)**:
   - `cancelIfExpired(Order $order)`: Evaluasi on-the-fly untuk pesanan berstatus `belum_bayar` yang melewati batas waktu (`expires_at <= now()`).
   - `cancelExpiredOrders(int $limit)`: Eksekusi batch pembatalan pesanan massal.
   - `cancelByBuyer(Order $order, ?string $reason)`: Pembatalan mandiri oleh pembeli (`cancelled_by = 'pembeli'`).
   - `cancelByAdmin(Order $order, string $reason, ?int $adminId)`: Pembatalan manual oleh admin toko (`cancelled_by = 'penjual'`).
   - Transaksi database atomik dengan *pessimistic row locking* (`lockForUpdate`), pembaruan status payment menjadi `expired`, pencatatan audit log `order_status_logs`, pemulihan kuota diskon/promo via `DiscountService@revertUsage`, dan pembatalan transaksi Midtrans.
2. **Scheduler & Artisan CLI (`app/Console/Commands/CancelExpiredOrdersCommand.php`)**:
   - Command: `php artisan orders:cancel-expired {--limit=100}`
   - Terintegrasi di `routes/console.php` dijalankan setiap menit (`everyMinute()`) secara background tanpa tumpang tindih (`withoutOverlapping()`).
3. **Lazy / Real-Time Evaluation on Read**:
   - `GET /api/checkout` & `GET /api/checkout/{id}` otomatis membatalkan pesanan kedaluwarsa saat dibaca sehingga data selalu up-to-date.
   - `GET /api/orders` menyediakan riwayat pesanan pelanggan dengan pagination (`page`, `per_page`, maksimum 100), filter `status`, dan pencarian nomor pesanan melalui `search`. Respons `data` berisi objek paginator Laravel (`data`, `current_page`, `last_page`, `per_page`, `total`, dan tautan halaman).
   - Contoh: `GET /api/orders?status=dikirim&search=ORD-2026&per_page=10&page=1` (wajib autentikasi Sanctum). Status yang didukung: `belum_bayar`, `menunggu_verifikasi`, `paid`, `dikemas`, `dikirim`, `selesai`, `batal`, dan `dibatalkan`.
   - Pengujian fitur endpoint ini tersedia di `tests/Feature/OrderHistoryTest.php`.
4. **API Endpoints Baru (`routes/api.php`)**:
   - `POST /api/checkout/{id}/cancel` (Buyer: Batalkan pesanan unpaid).
   - `GET /api/admin/orders` (Admin: Daftar pesanan dengan filter status & search, pagination, timeline status, serta jumlah pesanan tiap status pada `meta.status_counts` untuk tab).
   - `GET /api/admin/orders/{id}` (Admin: Detail pesanan lengkap).
   - `POST /api/admin/orders/cancel-expired` (Admin: Sweep manual pesanan kedaluwarsa).
   - `GET /api/admin/orders/auto-cancel-stats` (Admin: Statistik pesanan unpaid & auto-cancel).
   - `POST /api/admin/orders/{id}/cancel` (Admin: Batalkan pesanan unpaid dengan alasan).
   - `PATCH /api/admin/orders/{id}/status` (Admin: Catat transisi proses `paid` → `dikemas` → `dikirim` → `selesai` pada `orders` dan `order_status_logs`; tahap hanya bisa maju satu langkah).
   - `GET|PUT /api/admin/store-settings/auto-cancel` (Admin: Kelola durasi batas waktu pembayaran 1–168 jam).

## PPL-19-02: Mengembangkan Backend & API Dashboard Penjualan

Dashboard admin mengambil data transaksi yang sudah dibayar dan menyediakan ringkasan omzet, jumlah pesanan, nilai rata-rata pesanan, tren penjualan harian, serta lima produk terlaris.

- `GET /api/admin/dashboard/sales` (Admin Bearer Token): ringkasan penjualan.
- Query `date_from` dan `date_to` opsional dengan format `YYYY-MM-DD`. Tanpa parameter, digunakan rentang 30 hari terakhir termasuk hari ini. Jika rentang diberikan, tanggal akhir harus sama atau setelah tanggal awal.
- Hanya pesanan berstatus `paid`, `dikemas`, `dikirim`, atau `selesai` yang memiliki `paid_at` yang dihitung. Omzet menggunakan `grand_total`; tren dan produk terlaris mengikuti tanggal pembayaran.
- Respons berisi `data.period`, `data.summary`, `data.daily_sales` (termasuk tanggal tanpa transaksi dengan nilai nol), dan `data.top_products`.
- Pengujian: `php artisan test --filter=AdminSalesDashboardTest`.
- Spesifikasi OpenAPI tersedia pada `/docs/api`, `/docs/api.json`, dan `public/api.json` setelah dijalankan melalui `php artisan scramble:export`.

5. **Testing**:
   - 	ests/Feature/AutoCancelOrderTest.php: 14 skenario pengujian unit & integrasi lengkap (**100% Passed**).
   - Dokumen arsitektur lengkap: [docs/AUTO_CANCEL_ORDER_SPEC.md](../docs/AUTO_CANCEL_ORDER_SPEC.md).

## PPL-20-02: Backend & API Riwayat dan Data Pelanggan

Endpoint pelanggan admin berada di bawah middleware Sanctum dan role `penjual`:

- `GET /api/admin/customers` menampilkan pelanggan (`role=pembeli`) yang pernah membuat pesanan, dengan pencarian nama/email/nomor telepon melalui `search` dan pagination (`page`, `per_page`, maksimum 100). Setiap pelanggan menyertakan `orders_count`, `total_spent` (pesanan berstatus `paid`, `dikemas`, `dikirim`, atau `selesai`), dan waktu pesanan terakhir (`orders_max_created_at`).
- `GET /api/admin/customers/{id}` menampilkan data kontak dan ringkasan transaksi pelanggan beserta daftar pesanan paginasi (`per_page` default 10). Tiap pesanan memuat item, pengiriman, pembayaran, dan log perubahan status.
- Pelanggan tidak dapat mengubah data dari endpoint ini; akun non-pembeli dan ID yang tidak ditemukan menghasilkan 404.

### Integrasi dengan `fe-masga`

Frontend admin menggunakan endpoint berikut pada halaman `/officemsga/pelanggan`:

| Kebutuhan | Endpoint | Parameter |
|---|---|---|
| Daftar pelanggan | `GET /api/admin/customers` | `search` (opsional), `page` (opsional), `per_page` (opsional, maksimum 100) |
| Detail pelanggan dan riwayat | `GET /api/admin/customers/{id}` | `page` (opsional), `per_page` (opsional, maksimum 100) |

Kedua endpoint memerlukan header `Authorization: Bearer <token-admin>` yang diperoleh melalui `POST /api/admin/login`. Request daftar dan detail menggunakan envelope JSON yang sama:

```json
{
  "status": "success",
  "message": "Daftar pelanggan berhasil diambil.",
  "data": {
    "current_page": 1,
    "data": [],
    "last_page": 1,
    "per_page": 12,
    "total": 0,
    "from": null,
    "to": null
  }
}
```

Pada endpoint detail, `data` berisi objek `customer` dan paginator `orders`. Setiap pesanan menyertakan `items`, `shipment`, `payment`, dan `status_logs`. Pagination dapat diminta dengan query string, misalnya `?page=2&per_page=5`.

Contoh pemanggilan setelah memperoleh token admin:

```bash
curl -H "Accept: application/json" \
  -H "Authorization: Bearer <token-admin>" \
  "http://127.0.0.1:8000/api/admin/customers?search=andi&page=1&per_page=12"

curl -H "Accept: application/json" \
  -H "Authorization: Bearer <token-admin>" \
  "http://127.0.0.1:8000/api/admin/customers/1?page=1&per_page=5"
```

Atur `NEXT_PUBLIC_API_URL` pada environment frontend agar mengarah ke URL API backend, contohnya `http://127.0.0.1:8000/api`. Pastikan backend berjalan dan database sudah dimigrasikan sebelum membuka halaman pelanggan admin.

---

## PPL-15: Backend & API Notifikasi Pesanan Masuk & Email Transaksional (Distributed Queue & Mailer)

Implementasi arsitektur terdistribusi untuk pengiriman notifikasi email transaksional dan in-app berbasis antrean (*asynchronous message queue*):

1. **Distributed Queue Worker & Resilience**:
   - Queue Job: pp/Jobs/SendOrderEmailJob.php (ShouldQueue, $tries = 3, $backoff = [10, 60, 300]).
   - Eksekusi pengiriman email di latar belakang (*non-blocking I/O*) tanpa membebani thread HTTP request pengguna.
   - Failure handler otomatis memperbarui status notifikasi menjadi ailed untuk audit trail dan recovery.
2. **Responsive HTML Email Templates & Mailables**:
   - OrderCreatedMail (
esources/views/emails/order-created.blade.php): Konfirmasi checkout pembeli dengan timer batas pembayaran dan tombol bayar.
   - PaymentConfirmedMail (
esources/views/emails/payment-confirmed.blade.php): Invoice lunas dan estimasi pengerjaan cetak.
   - OrderCancelledMail (
esources/views/emails/order-cancelled.blade.php): Pemberitahuan pesanan kedaluwarsa atau dibatalkan.
   - AdminNewOrderMail (
esources/views/emails/admin-new-order.blade.php): Alert pesanan baru untuk operator percetakan mempersiapkan bahan cetak.
3. **Core Notification Service (pp/Services/OrderNotificationService.php)**:
   - sendOrderCreated(Order ): Terhubung pada hook CheckoutController@store.
   - sendPaymentConfirmed(Order ): Terhubung pada webhook pembayaran PaymentController@handleNotification.
   - sendOrderCancelled(Order , string , ?string ): Terhubung pada hook OrderCancellationService.
   - 
esendNotification(Notification ): Mekanisme pengiriman ulang email yang gagal atau pending.
4. **API Endpoints (
outes/api.php)**:
   - GET /api/notifications: Daftar notifikasi pembeli (mendukung unread_only=true, pagination).
   - GET /api/notifications/unread-count: Badge counter notifikasi belum dibaca.
   - PATCH /api/notifications/{id}/read: Tandai notifikasi telah dibaca.
   - PATCH /api/notifications/read-all: Tandai seluruh notifikasi telah dibaca.
   - GET /api/admin/notifications/incoming-orders: Daftar pesanan masuk untuk penjual.
   - GET /api/admin/notifications/incoming-orders/unread-count: Counter pesanan masuk belum dibaca.
   - PATCH /api/admin/notifications/incoming-orders/read-all: Tandai seluruh pesanan masuk dibaca.
   - PATCH /api/admin/notifications/incoming-orders/{id}/read: Tandai satu pesanan masuk dibaca.
   - GET /api/admin/notifications: Daftar seluruh log notifikasi email & in-app toko.
   - GET /api/admin/notifications/stats: Metrik agregasi statistik pengiriman email (success, failed, pending).
   - POST /api/admin/notifications/{id}/resend: Pengiriman ulang manual email notifikasi.

---

## PPL-14: Backend & API Fitur Toko Libur (Store Vacation Mode & Operation Guard)

Implementasi arsitektur enterprise e-commerce untuk pengelolaan mode libur toko (*Store Vacation Mode* / *Holiday Mode*), perlindungan transaksi pesanan masuk (*Checkout Protection Guard*), dan transparansi operasional toko:

1. **Arsitektur Caching Berperforma Tinggi (Cache-Aside Pattern)**:
   - Status libur toko di-cache menggunakan key store:holiday_status dengan TTL 3600 detik (1 jam) untuk memastikan latensi minimal pada endpoint beranda, katalog, dan checkout bertrafik tinggi.
   - Mekanisme *automatic cache invalidation* saat admin memperbarui status atau melakukan toggle libur, menjamin konsistensi data secara instan (*zero stale data*).
2. **Proteksi Pembuatan Pesanan (Fail-Fast Middleware & Controller Defense)**:
   - Middleware EnsureStoreIsOpen ('store.open'): Terpasang pada POST /api/checkout untuk menolak request sebelum parsing payload berat atau eksekusi query database jika toko sedang libur.
   - Return status HTTP 422 Unprocessable Entity dengan error code baku STORE_ON_HOLIDAY, pesan informatif kustom dari penjual, serta memastikan tidak ada pesanan (Order) yang terbentuk dan isi keranjang belanja (CartItem) pembeli tetap aman/tersimpan.
3. **Penjadwalan Libur Terpadu (Scheduled Vacation Window)**:
   - Mendukung penutupan toko terjadwal (holiday_start dan holiday_end) selain toggle instan (on/off).
   - Domain logic StoreSetting::isCurrentlyHoliday() mengevaluasi jendela waktu aktif secara otomatis tanpa memerlukan intervensi manual cron saat libur berakhir.
4. **Transparansi Estimasi Pengiriman & Beranda**:
   - POST /api/checkout/shipping-cost: Menyertakan flag is_holiday, holiday_message, serta penambahan buffer +2 hari kerja pada estimasi pengiriman pesanan cetak saat toko libur.
   - GET /api/home: Menyajikan objek metadata toko (store) secara terintegrasi dengan field is_holiday, is_open, can_checkout, dan holiday_message.
5. **Daftar Endpoint API Fitur Toko Libur**:
   - GET /api/store/status: Endpoint publik (tanpa autentikasi) untuk memeriksa status operasional toko, status checkout, pesan libur, dan jadwal libur (dilengkapi header Cache-Control: public, max-age=60).
   - GET /api/store-settings/holiday: Alias publik untuk integrasi frontend.
   - GET /api/admin/store-settings/holiday: Endpoint admin (wajib uth:sanctum & role penjual) untuk melihat konfigurasi toko libur beserta ringkasan pesanan aktif (ctive_orders_summary: unpaid, needs processing, packing, shipping).
   - PUT /api/admin/store-settings/holiday: Endpoint admin untuk memperbarui status libur (is_holiday), pesan kustom (holiday_message, max 255 karakter), serta jadwal rentang tanggal (holiday_start, holiday_end).
   - POST /api/admin/store-settings/holiday/toggle: Endpoint admin untuk toggle cepat status buka/libur dalam satu klik.
6. **Pengujian Otomatis (Test Suite)**:
   - 	ests/Feature/StoreHolidayTest.php: 13 skenario pengujian unit & fitur komprehensif (**100% Passed, 42 Assertions**).
   - 	ests/Feature/CheckoutTest.php: 23 skenario pengujian transaksi checkout (**100% Passed, 90 Assertions**).
