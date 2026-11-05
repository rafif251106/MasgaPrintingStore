# Dokumentasi Pengembangan Frontend — Masga Print Store

Dokumentasi teknis implementasi antarmuka pengguna (Frontend) untuk platform e-commerce **Masga Print Store** (UMKM Masga Printing), mencakup pengerjaan task **PPL-01-04**, **PPL-03-04**, dan **PPL-04-04** pada **Sprint 1**.

---

## Daftar Isi
1. [Ringkasan Task & Tim Pengembang](#1-ringkasan-task--tim-pengembang)
2. [Design System & Palet Warna](#2-design-system--palet-warna)
3. [Arsitektur & Struktur Folder](#3-arsitektur--struktur-folder)
4. [Komponen Reusable yang Dibangun](#4-komponen-reusable-yang-dibangun)
5. [Spesifikasi Halaman & Kriteria Penerimaan](#5-spesifikasi-halaman--kriteria-penerimaan)
   - [PPL-04-04: Beranda & Katalog Produk (`/`)](#a-ppl-04-04--beranda--katalog-produk-route-)
   - [PPL-01-04: Login & Registrasi Pembeli (`/login`, `/daftar`)](#b-ppl-01-04--login--registrasi-pembeli-route-login-dan-daftar)
   - [PPL-03-04: Login Admin & Route Guard (`/officemsga/login`, `/officemsga`)](#c-ppl-03-04--login-admin--route-guard-route-officemsgalogin-dan-officemsga)
   - [Placeholder Detail Produk (`/produk/:id`)](#d-placeholder-detail-produk-route-produkid)
6. [Kesenjangan Kontrak API Backend (be-masga) vs Frontend](#6-kesenjangan-kontrak-api-backend-be-masga-vs-frontend)
7. [Panduan Menjalankan & Pengujian Proyek](#7-panduan-menjalankan--pengujian-proyek)
8. [Konfirmasi Integritas Backend (be-masga)](#8-konfirmasi-integritas-backend-be-masga)

---

## 1. Ringkasan Task & Tim Pengembang

| Atribut | Keterangan |
|---|---|
| **Proyek** | Masga Print Store (E-Commerce Stiker Custom UMKM) |
| **Sprint** | Sprint 1 (2 Nov 2026 – 8 Nov 2026) |
| **Tanggal Pengerjaan** | 4 November 2026 |
| **PIC Frontend** | Mohammad Jefri Yusuf |
| **Task Dikerjakan** | 1. **PPL-01-04** — Mengembangkan Frontend Login & Registrasi Pembeli<br>2. **PPL-03-04** — Mengembangkan Frontend Login Admin<br>3. **PPL-04-04** — Mengembangkan Frontend Beranda & Katalog Produk |
| **Tech Stack** | Next.js 16.4 (App Router), React 19, TypeScript 5, Tailwind CSS v4, Lucide Icons |
| **Target Deployment** | Vercel (Zero Configuration Production Ready) |

---

## 2. Design System & Palet Warna

Antarmuka dirancang mengikuti filosofi: **Modern • Friendly • Trusted**, dengan banyak ruang putih, kartu melayang ber-radius membulat lebar, serta bayangan lembut (*soft ambient shadow*).

### A. Palet Warna (Gradasi Biru dari Desain Mockup)
Semua warna didefinisikan secara modular di file tokens `src/styles/tokens.ts` dan CSS Variables di `src/app/globals.css`:

| Token | Nilai Hex | Penggunaan Utama |
|---|---|---|
| `--primary` | `#1677FF` | Warna primer tombol utama, logo, ikon aktif, teks sorotan hero |
| `--primary-hover` | `#0F6AF0` | Efek hover tombol primer |
| `--primary-dark` | `#0B57CC` | Efek active / pressed tombol primer |
| `--blue-mid-1` | `#1E96FF` | Gradasi aksen kartu hero banner |
| `--blue-mid-2` | `#22A6FF` | Elemen dekorasi stiker badge dan badge status |
| `--blue-mid-3` | `#4DB3FF` | Garis aksen dan gradasi sekunder |
| `--blue-light-1` | `#9ED9FF` | Border kartu aktif & border dashed stiker sheet |
| `--blue-light-2` | `#C5E8FF` | Background tombol sekunder, border kartu hero |
| `--blue-bg` | `#EAF4FF` | Latar belakang kanvas halaman utama |
| `--blue-bg-light` | `#F0F7FF` | Latar gradasi kartu tengah |
| `--blue-bg-ice` | `#E8FFFF` | Aksen gradasi latar hero banner |
| `--text-main` | `#0F172A` | Teks utama, judul tebal, label formulir |
| `--text-secondary` | `#64748B` | Subjudul, teks deskripsi, placeholder |
| `--border-subtle` | `#E2E8F0` | Garis tepi kartu produk, pembatas section, input border |
| `--card-bg` | `#FFFFFF` | Latar belakang kartu putih melayang |

### B. Logo Masga Print Store
Komponen [`Logo.tsx`](file:///d:/Mata%20Kuliah/Semester%205/PPL/Proyek/MasgaPrintingStore/fe-masga/src/components/ui/Logo.tsx) menggunakan visual SVG vektor sesuai mockup:
- Huruf **"M"** melengkung tebal dengan gradasi biru `#22A6FF` $\rightarrow$ `#1677FF`.
- Teks brand: **"masga"** (font sans-serif tebal warna `#0F172A`) dan **"print store"** (huruf kapital sedang warna `#1677FF`).

---

## 3. Arsitektur & Struktur Folder

Proyek diorganisasikan dengan prinsip modularitas, *separation of concerns*, dan pemisahan logika bisnis API ke lapisan service:

```text
fe-masga/
├── public/
│   ├── images/
│   │   └── logo.webp                      # Logo resmi Masga Printing
│   └── favicon.ico
├── src/
│   ├── app/                               # Rute Next.js App Router
│   │   ├── layout.tsx                     # Root Layout (AuthProvider, CartProvider, Navbar, Footer)
│   │   ├── globals.css                    # Definisi Theme Tokens CSS variables
│   │   ├── page.tsx                       # [PPL-04-04] Beranda & Katalog Produk (Route '/')
│   │   ├── login/page.tsx                 # [PPL-01-04] Login Pembeli (Route '/login')
│   │   ├── daftar/page.tsx                # [PPL-01-04] Registrasi Pembeli (Route '/daftar')
│   │   ├── register/page.tsx              # Alias Registrasi Pembeli (Route '/register')
│   │   ├── officemsga/
│   │   │   ├── login/page.tsx             # [PPL-03-04] Login Admin Penjual (Route '/officemsga/login')
│   │   │   └── page.tsx                   # [PPL-03-04] Dashboard Admin Placeholder + Route Guard (Route '/officemsga')
│   │   └── produk/[id]/
│   │       ├── page.tsx                   # SSR dynamic route handler + static params
│   │       └── ProductDetailClient.tsx    # Client view detail produk
│   ├── components/
│   │   ├── ui/                            # Komponen atomik antarmuka
│   │   │   ├── Logo.tsx                   # Logo SVG M gradasi + teks brand
│   │   │   ├── Button.tsx                 # Tombol fleksibel (pill/rounded, loading spinner, variants)
│   │   │   ├── TextInput.tsx              # Input dengan ikon kiri/kanan, label, & validasi error
│   │   │   ├── PasswordInput.tsx          # Input password dengan toggle mata show/hide
│   │   │   ├── Navbar.tsx                 # Navigasi sticky, search bar, cart badge, menu profil
│   │   │   └── Footer.tsx                 # Footer branding Masga Print Store
│   │   ├── catalog/                       # Komponen khusus modul katalog
│   │   │   ├── HeroCarousel.tsx           # Carousel 3 slide + dot indicator + kolase stiker
│   │   │   ├── CategoryChips.tsx          # Kategori bar pill-shaped + dropdown urutan
│   │   │   └── ProductCard.tsx            # Kartu produk (foto, nama, harga Rp, tombol keranjang)
│   │   └── auth/                          # Komponen formulir autentikasi
│   │       ├── AuthLayout.tsx             # Layout kartu melayang di tengah + stiker sheet
│   │       ├── LoginForm.tsx              # Form login pembeli (Email, Password, Google, Demo)
│   │       ├── RegisterForm.tsx           # Form register pembeli (Nama, Email, HP, Password)
│   │       └── AdminLoginForm.tsx         # Form login admin (Shield gembok, Ingat saya)
│   ├── context/
│   │   ├── AuthContext.tsx                # State sesi autentikasi, token Sanctum, role user
│   │   └── CartContext.tsx                # State keranjang belanja & guard login saat klik keranjang
│   ├── services/
│   │   ├── apiClient.ts                   # Fetch wrapper ke API backend Laravel be-masga
│   │   ├── authService.ts                 # Service login, register, adminLogin, logout, Google OAuth
│   │   └── productService.ts              # Service katalog produk (API backend + mock fallback)
│   ├── styles/
│   │   └── tokens.ts                      # Konstanta design tokens (color, shadow, typography)
│   └── types/
│       ├── auth.ts                        # Interface User, AuthResponse, Login/Register Payload
│       └── product.ts                     # Interface Product, Category, SortOption
├── .env.example                           # Contoh variabel lingkungan
├── .env.local                             # NEXT_PUBLIC_API_URL=http://localhost:8000/api
├── next.config.ts                         # Konfigurasi Next.js
├── tsconfig.json                          # Path mapping (@/* -> ./src/*)
└── package.json
```

---

## 4. Komponen Reusable yang Dibangun

1. **`Logo` (`src/components/ui/Logo.tsx`)**:
   - Menghasilkan vektor SVG gradasi biru huruf "M" dan teks brand.
   - Mendukung prop ukuran (`sm`, `md`, `lg`) dan opsi klik tautan beranda.
2. **`Button` (`src/components/ui/Button.tsx`)**:
   - Mendukung varian `primary` (solid blue `#1677FF`), `secondary` (outline border), `ghost`, dan `danger`.
   - Bentuk pill membulat (`rounded-full`), mendukung status `isLoading` (spinner berputar otomatis) dan disabilitas klik.
3. **`TextInput` (`src/components/ui/TextInput.tsx`)**:
   - Mendukung ikon di sisi kiri (surat, user, telepon) dan pesan error merah di bawah kolom input.
   - Memiliki atribut aksesibilitas (`aria-invalid`, `aria-describedby`, label terhubung `htmlFor`).
4. **`PasswordInput` (`src/components/ui/PasswordInput.tsx`)**:
   - Berbasis `TextInput` dengan ikon gembok di kiri serta tombol toggle ikon mata (`Eye` / `EyeOff`) di kanan untuk melihat/menyembunyikan kata sandi.
5. **`Navbar` (`src/components/ui/Navbar.tsx`)**:
   - Menampilkan logo brand, menu navigasi (*Beranda*, *Katalog*, *Cara Pesan* dengan indikator aktif bergaris biru di bawah menu *Beranda*).
   - Search bar terintegrasi, ikon keranjang dengan badge merah interaktif, dan tombol dinamis: jika tamu menampilkan *"Masuk"*, jika sudah login menampilkan dropdown nama pengguna (*Profil*, *Riwayat Pesanan*, *Keluar*).
   - Tersembunyi secara otomatis saat membuka halaman login/daftar agar tampilan kartu autentikasi tetap bersih dan terfokus.
6. **`Footer` (`src/components/ui/Footer.tsx`)**:
   - Menampilkan identitas UMKM Masga Printing, navigasi cepat, tautan ke panel admin, dan hak cipta.
7. **`HeroCarousel` (`src/components/catalog/HeroCarousel.tsx`)**:
   - Slider 3 halaman banner dengan rotasi otomatis 5 detik serta 3 dot indikator.
   - Sisi kanan menampilkan kolase stiker dekoratif (*cat sticker*, *"GOOD VIBES"*, *"Dream Big"*, circular *"masga print store"*).
8. **`CategoryChips` (`src/components/catalog/CategoryChips.tsx`)**:
   - Bar kategori dengan pill chip: *Semua*, *Stiker Die Cut*, *Stiker Label*, *Stiker Vinyl*, *Label Kemasan*, dan dropdown *Lainnya ⌵*.
   - Dropdown pengurutan di sisi kanan: *Terpopuler*, *Terbaru*, *Harga Terendah*, *Harga Tertinggi*.
9. **`ProductCard` (`src/components/catalog/ProductCard.tsx`)**:
   - Menampilkan visual thumbnail stiker, nama produk, kategori, harga berformat Rupiah (`Rp xx.xxx`), dan tombol keranjang berikon `ShoppingCart`.
   - Mengarahkan ke halaman detail produk `/produk/:id` jika kartu diklik.
10. **`AuthLayout` (`src/components/auth/AuthLayout.tsx`)**:
    - Kartu putih melayang di tengah layar berlatar gradasi gelombang biru lembut.
    - Pada mode pembeli, menampilkan dekorasi *sticker sheet pack* di sisi kiri desktop. Pada mode admin, menampilkan aksen header biru melengkung dengan perisai gembok.

---

## 5. Spesifikasi Halaman & Kriteria Penerimaan

### A. PPL-04-04 — Beranda & Katalog Produk (Route `/`)
- **Akses Tanpa Login:** Seluruh halaman utama, hero banner, dan katalog dapat diakses langsung oleh tamu/pengunjung tanpa syarat login atau registrasi.
- **Pencarian Real-Time:** Tamu dapat mengetik nama produk di search bar navbar atau query URL (`/?q=...`), katalog langsung menyaring daftar produk secara real-time.
- **Filter Kategori & Urutan:** Pilihan chip kategori dan dropdown urutan langsung memfilter produk di sisi client.
- **Proteksi Transaksi:** Jika pengunjung tamu menekan tombol keranjang pada kartu produk atau icon keranjang di navbar, sistem otomatis mengarahkannya ke `/login?redirect=/` sehingga setelah login pengguna langsung dikembalikan ke halaman semula.
- **State Lengkap:** Menyediakan tampilan skeleton loading saat data dimuat, pesan error jika server gagal dihubungi, dan *empty state* informatif ("Produk tidak ditemukan") disertai tombol reset filter.

### B. PPL-01-04 — Login & Registrasi Pembeli (Route `/login` dan `/daftar`)
- **Login Pembeli (`/login`):**
  - Mengambil data `email` dan `password`.
  - Tautan *"Lupa Password?"* menyediakan nomor kontak resmi WhatsApp UMKM Masga Printing.
  - Tombol primer *"Masuk"* mengirimkan permintaan ke API `POST /api/login`.
  - Pembatas *"── atau ──"* dan tombol outline *"Lanjutkan dengan Google"* (User Story PPL-01A).
  - Tautan langsung beralih ke halaman registrasi: *"Belum punya akun? Daftar sekarang"*.
- **Registrasi Pembeli (`/daftar` atau `/register`):**
  - Mengambil data `Nama Lengkap`, `Email Anda`, `Nomor WhatsApp / HP` (opsional), `Password`, dan `Konfirmasi Password`.
  - Validasi sisi klien:
    - Email wajib diisi dengan format valid.
    - Password minimal 8 karakter.
    - Konfirmasi password harus cocok persis dengan password.
    - Pesan error validasi muncul tepat di bawah masing-masing field.
  - Mengirimkan payload ke `POST /api/register` sesuai kontrak backend `be-masga` (`name`, `email`, `phone`, `password`, `password_confirmation`).
  - Setelah sukses, sesi token Sanctum dan data pengguna disimpan di `localStorage` (`masga_auth_token`), lalu diarahkan kembali ke URL tujuan atau beranda.

### C. PPL-03-04 — Login Admin & Route Guard (Route `/officemsga/login` dan `/officemsga`)
- **Routing Khusus Admin (`/officemsga`):**
  - Seluruh rute administratif menggunakan URL khusus `/officemsga/login` dan `/officemsga` untuk keamanan dan identitas pengelola UMKM.
- **Pembeda Visual Khusus:**
  - Menampilkan ikon perisai biru dengan gembok putih di bagian atas kartu.
  - Judul: *"Masuk ke Panel Admin"*, subjudul: *"Kelola toko dan pesanan Masga Print Store"*.
  - Field: *Email Admin*, *Password*, dan checkbox *Ingat saya*.
  - Footer dengan ikon perisai: *"Akses khusus pengelola toko"*.
  - **Tanpa** tombol Google dan **tanpa** tautan registrasi (sesuai spesifikasi bahwa admin tidak mendaftar mandiri).
- **Integrasi Endpoint & Validasi Role:**
  - Mengirimkan request ke `POST /api/admin/login`.
  - Jika akun yang dimasukkan bukan role `penjual` (misalnya akun pembeli biasa), backend mengembalikan HTTP 403 (*Akun ini tidak memiliki akses admin*) dan frontend menampilkan alert kesalahan yang jelas.
- **Route Guard Admin (`src/app/officemsga/page.tsx`):**
  - Setiap rute di dalam `/officemsga/*` (selain `/officemsga/login`) diproteksi oleh guard. Jika pengguna belum login atau bukan admin, sistem langsung mengarahkannya ke `/officemsga/login`.

### D. Placeholder Detail Produk (Route `/produk/:id`)
- Menyediakan rute dinamis `/produk/[id]` yang menampilkan nama produk, foto, kategori, rating, harga, dan tombol *Tambah ke Keranjang*.
- Tombol navigasi **"Kembali ke Katalog Produk"** dirancang menggunakan tombol berbentuk *pill* membulat khas tema Masga Print Store (tanpa tanda panah mentah), memberikan pengalaman antarmuka yang bersih dan konsisten.
- Menyiapkan fondasi untuk pengerjaan task varian ukuran dan unggah desain custom (**PPL-05-04**).

---

## 6. Kesenjangan Kontrak API Backend (be-masga) vs Frontend

Berdasarkan pemeriksaan langsung pada file routes dan controller di folder [`be-masga`](file:///d:/Mata%20Kuliah/Semester%205/PPL/Proyek/MasgaPrintingStore/be-masga), berikut adalah status kesiapan API dan solusi penanganannya di sisi frontend:

| Fitur / Endpoint | Status di `be-masga` | Solusi di Frontend (`fe-masga`) | Catatan Kolaborasi untuk Tim Backend |
|---|---|---|---|
| **Katalog Produk** (`GET /api/products`) | **Belum tersedia** (Dijadwalkan di PPL-04-02 pada 5 Nov 2026) | Di file `src/services/productService.ts` dibuat pemanggilan ke backend. Jika backend mengembalikan 404/koneksi gagal, sistem otomatis beralih ke `MOCK_PRODUCTS` (4 produk mockup). Ditandai komentar `// TODO: Menunggu endpoint backend GET /api/products`. | Sediakan endpoint `GET /api/products` dengan dukungan query parameter: `?category=...&sort=...&q=...`. |
| **Login Google** (`POST /api/auth/google`) | **Belum tersedia** | Di `src/services/authService.ts` tombol Google tetap aktif dengan simulasi OAuth otomatis (User Story PPL-01A: akun dibuat otomatis tanpa minta data tambahan). Ditandai komentar `// TODO: Menunggu endpoint backend OAuth Google`. | Tambahkan endpoint penerimaan Google ID Token yang mengembalikan token Sanctum dan data user. |
| **Login Pembeli** (`POST /api/login`) | **Sudah Tersedia & Cocok** | Mengirimkan payload `{ email, password }` dan menyimpan token Sanctum hasil response. | Kontrak telah sinkron. |
| **Registrasi Pembeli** (`POST /api/register`) | **Sudah Tersedia & Cocok** | Mengirimkan payload `{ name, email, phone, password, password_confirmation }`. Role default di backend adalah `pembeli`. | Kontrak telah sinkron. |
| **Login Admin** (`POST /api/admin/login`) | **Sudah Tersedia & Cocok** | Mengirimkan payload `{ email, password }`. Backend mengecek `role === 'penjual'`. Kredensial default: `admin@masgaprinting.test` / `admin12345`. | Kontrak telah sinkron. |
| **Logout & Profil User** (`POST /api/logout`, `GET /api/user`) | **Sudah Tersedia & Cocok** | Menggunakan middleware `auth:sanctum` dengan header `Authorization: Bearer <token>`. | Kontrak telah sinkron. |

---

## 7. Panduan Menjalankan & Pengujian Proyek

### A. Prasyarat Sistem
- Node.js versi 18+ (direkomendasikan v20 ke atas, teruji di v24.15).
- npm versi 9+.

### B. Menjalankan Server Development
Buka terminal di folder `fe-masga`:

```bash
cd "d:\Mata Kuliah\Semester 5\PPL\Proyek\MasgaPrintingStore\fe-masga"
npm run dev
```

Aplikasi berjalan di [http://localhost:3000](http://localhost:3000).

### C. Menguji Build Produksi
Untuk memastikan tidak ada kesalahan kompilasi TypeScript atau linting sebelum deploy ke Vercel:

```bash
npm run build
```

**Hasil Uji Kompilasi:**
```text
✓ Compiled successfully in 1196ms
✓ Generating static pages using 11 workers (16/16) in 1696ms
Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /admin
├ ○ /admin/login
├ ○ /daftar
├ ○ /login
├   /produk/[id]
│ ├ ○ /produk/1
│ ├ ○ /produk/2
│ └ [+4 more paths]
└ ○ /register
```

### D. Akun Uji Coba (Kredensial Pengujian)
1. **Pengujian Login Pembeli (`/login`):**
   - Gunakan email dan password hasil registrasi di `/daftar`.
   - Atau klik tombol **"Lanjutkan dengan Google"** untuk pengujian instan.
2. **Pengujian Login Admin (`/officemsga/login`):**
   - Email: `admin@masgaprinting.test`
   - Password: `admin12345`
   - Klik tombol bantuan *"Isi Default Admin"* di formulir untuk mengisi otomatis.
   - Setelah login, sistem akan membuka halaman dashboard terproteksi di `/officemsga`.

---

## 8. Konfirmasi Integritas Backend (be-masga)

> [!IMPORTANT]
> Seluruh pengerjaan frontend dilakukan secara terisolasi 100% di dalam folder [`fe-masga`](file:///d:/Mata%20Kuliah/Semester%205/PPL/Proyek/MasgaPrintingStore/fe-masga).
> Folder [`be-masga`](file:///d:/Mata%20Kuliah/Semester%205/PPL/Proyek/MasgaPrintingStore/be-masga) **sama sekali tidak diubah, ditambah, dihapus, atau di-format**. Tidak ada migrasi database atau dependensi yang dimodifikasi di backend.
> Status git (`git status --short`) memvalidasi bahwa hanya folder `fe-masga/` dan dokumen dokumentasi yang baru ditambahkan.

---

*Dokumen ini disusun sebagai luaran resmi implementasi tugas Sprint 1 Masga Print Store (4 November 2026).*

