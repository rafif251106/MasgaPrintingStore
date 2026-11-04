# Pembuatan Wireframe & Penentuan Elemen Desain

## Deskripsi

Tahap ini merupakan proses perancangan tampilan awal (wireframe) dan penentuan elemen desain antarmuka pengguna (UI) untuk aplikasi e-commerce Maskaprinting. Perancangan dilakukan sebagai acuan dalam proses pengembangan antarmuka aplikasi agar memiliki struktur, tata letak, dan pengalaman pengguna yang baik.

## Figma Design

Desain wireframe dan elemen antarmuka aplikasi dapat dilihat melalui tautan Figma berikut:

[*Buka Desain Wireframe & UI Maskaprinting di Figma*](https://www.figma.com/design/y1QgVQIvHCW8YnbwjsdDsM/Untitled?node-id=2-2&t=qK0YceD4tJz5luVU-1)


## UI/UX Login & Registrasi Pembeli

https://www.figma.com/design/y1QgVQIvHCW8YnbwjsdDsM/Untitled?node-id=2-2&t=qK0YceD4tJz5luVU-1

## UI/UX Login Admin

https://www.figma.com/design/y1QgVQIvHCW8YnbwjsdDsM/Untitled?node-id=2-2&t=qK0YceD4tJz5luVU-1


---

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
  - `POST /api/profile/photo` - Mengunggah / mengganti foto profil ke storage disk `public`.
  - `DELETE /api/profile/photo` - Menghapus foto profil dari storage dan database.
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
