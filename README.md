<p align="center">
  <img src="masga-logo/01%20Logo%20Lengkap%20Horizontal/PNG%20transparan/masga-logo-horizontal.png" alt="Logo Masga Printing Store" width="260" />
</p>

<h1 align="center">Masga Printing Store</h1>

<p align="center">
  Aplikasi e-commerce pemesanan stiker custom dan produk percetakan untuk UMKM Masga Printing.<br />
  Proyek Mata Kuliah Proyek Perangkat Lunak (PPL) Semester Ganjil 2026/2027.
</p>

<p align="center">
  <a href="https://masga-printing-store.vercel.app/">Demo Aplikasi</a> •
  <a href="DOKUMENTASI_SCRUM.md">Dokumentasi Scrum</a> •
  <a href="DOKUMENTASI_FRONTEND.md">Dokumentasi Frontend</a>
</p>

---

## Deskripsi Aplikasi

Masga Printing Store adalah web e-commerce yang dibuat untuk membantu UMKM Masga Printing dalam mengelola pemesanan stiker dan label kemasan. Pembeli bisa langsung memilih produk, menentukan varian ukuran, mengunggah file desain sendiri atau memilih template yang tersedia, menghitung ongkos kirim otomatis, hingga melakukan pembayaran secara online.

Di sisi pengelola toko, aplikasi ini menyediakan panel admin untuk mengatur katalog produk dan stok, memproses pesanan masuk, mengirim notifikasi email ke pelanggan, serta memantau laporan penjualan.

### Fitur Utama

**Halaman Pembeli**
- Katalog produk dengan pencarian, filter kategori, dan pengurutan harga (bisa diakses tanpa login)
- Pilihan varian ukuran, mode desain custom (unggah PNG/JPG/PDF dengan crop) atau template kode desain, serta catatan pesanan
- Keranjang belanja dengan pratinjau desain custom yang sudah diunggah
- Perhitungan ongkos kirim otomatis menggunakan API RajaOngkir saat checkout
- Pembayaran online mode sandbox menggunakan QRIS dan Virtual Account (BCA, BNI, BRI, Mandiri) via Midtrans
- Riwayat pesanan, pelacakan nomor resi, pembatalan pesanan sebelum dibayar, dan notifikasi email status pesanan

**Panel Admin (`/officemsga`)**
- Pengelolaan produk, galeri foto, varian/SKU, dan opsi mode desain (custom/template)
- Pengelolaan pesanan masuk per status, cek file desain pembeli, dan input nomor resi
- Peringatan stok menipis (rule-based) dan fitur tambah stok cepat
- Pengaturan diskon otomatis dan kode promo
- Pengaturan toko (alamat asal pengiriman, kurir, metode pembayaran, auto-cancel, dan mode toko libur)
- Dashboard ringkasan penjualan, riwayat email pelanggan, serta data dan riwayat transaksi pelanggan

---

## Tangkapan Layar Aplikasi

Aplikasi dapat diakses di **[https://masga-printing-store.vercel.app/](https://masga-printing-store.vercel.app/)**

### Beranda & Katalog Produk
![Beranda dan Katalog Produk Masga Printing Store](docs/screenshots/beranda.png)

### Halaman Login Pembeli
![Halaman Login Pembeli Masga Printing Store](docs/screenshots/login-pembeli.png)

### Halaman Login Admin
![Halaman Login Panel Admin Masga Printing Store](docs/screenshots/login-admin.png)

### Dashboard Ringkasan Admin
![Dashboard Admin Masga Printing Store](docs/screenshots/admin-dashboard.png)

### Kelola Pesanan Admin
![Kelola Pesanan Admin Masga Printing Store](docs/screenshots/admin-pesanan.png)

---

## Daftar Anggota Tim & Peran

| No | Nama | Peran |
|---|---|---|
| 1 | Mohammad Jefri Yusuf | Product Owner & Frontend Developer |
| 2 | Moh. Rafif Zaki | Scrum Master, Backend Developer & QA / Tester |
| 3 | Saiful Rijal | Backend Developer & Database |
| 4 | Moh Nashrun Yasir | UI/UX Designer & Frontend Developer |
| 5 | Moh. Ainur Ilyas Akbar | UI/UX Designer, Frontend Developer & Dokumentasi SRS |
| 6 | M. Andhika Erdy Rabbani | QA / Tester & Dokumentasi / Video |

Pembagian task dan jadwal pengerjaan per sprint dapat dilihat di [DOKUMENTASI_SCRUM.md](DOKUMENTASI_SCRUM.md).

---

## Teknologi yang Digunakan

- **Frontend (`fe-masga`):** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend (`be-masga`):** Laravel 13, PHP 8.3+, Laravel Sanctum, MySQL
- **Integrasi & Layanan:** Midtrans (Sandbox), RajaOngkir, Laravel Queue (Database), SMTP Email

---

## Struktur Folder

```text
MasgaPrintingStore/
├── be-masga/                 # Backend API (Laravel)
├── fe-masga/                 # Frontend Web (Next.js)
├── docs/                     # Spesifikasi, laporan, dan screenshot
├── masga-logo/               # Aset logo Masga Printing
├── srs/                      # Panduan proyek dan dokumen kebutuhan
├── DOKUMENTASI_SCRUM.md      # Catatan backlog dan sprint
├── DOKUMENTASI_FRONTEND.md   # Dokumentasi frontend
└── README.md
```

---

## Cara Menjalankan Aplikasi

### Kebutuhan Sistem

- PHP >= 8.3 dan Composer
- MySQL / MariaDB (bisa menggunakan Laragon atau XAMPP)
- Node.js >= 20 dan npm

### 1. Menjalankan Backend (`be-masga`)

```bash
cd be-masga
composer install
cp .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi database, Midtrans (sandbox), RajaOngkir, dan SMTP email di file `be-masga/.env`. Pastikan file `.env` tidak di-commit ke repositori.

Setelah itu jalankan migrasi dan server Laravel:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Untuk memproses antrean notifikasi email, jalankan worker di terminal terpisah:

```bash
cd be-masga
php artisan queue:work --tries=3
```

Backend berjalan di `http://localhost:8000`.

### 2. Menjalankan Frontend (`fe-masga`)

```bash
cd fe-masga
npm install
```

Buat file `fe-masga/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Lalu jalankan aplikasi:

```bash
npm run dev
```

Frontend berjalan di `http://localhost:3000` (login admin di `/officemsga/login`).

---

## Dokumen Terkait

- [Dokumentasi Scrum & Sprint Backlog](DOKUMENTASI_SCRUM.md)
- [Dokumentasi Frontend](DOKUMENTASI_FRONTEND.md)
- [Panduan Proyek PPL](srs/Panduan%20Proyek%20PPL%20-%20Fifin%20AM.md)

---

## Mitra UMKM

- **Aga Renaldi** (Pemilik UMKM Masga Printing)
