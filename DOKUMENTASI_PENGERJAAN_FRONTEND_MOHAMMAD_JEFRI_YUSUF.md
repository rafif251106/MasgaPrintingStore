# Laporan Dokumentasi Pengembangan Frontend — Masga Print Store
## Pengembang: Mohammad Jefri Yusuf (Frontend Developer)

---

## 1. Identitas Pengembang & Ringkasan Proyek

| Informasi | Keterangan |
|---|---|
| **Nama Pengembang** | **Mohammad Jefri Yusuf** |
| **Peran (Role)** | **Frontend Developer** |
| **Nama Proyek** | **Masga Print Store** (Platform E-Commerce Percetakan Stiker UMKM) |
| **Mata Kuliah / Kegiatan** | Proyek Pengembangan Perangkat Lunak (PPL) |
| **Lingkup Pengerjaan** | Seluruh Antarmuka Pengguna (Frontend `fe-masga`) meliputi Pembeli & Panel Admin |
| **Status Kode** | **100% Siap Produksi**, Lulus Uji Linting (`0 error, 0 warning`), Lulus Build Next.js (`26/26 rute`) |

---

## 2. Stack Teknologi & Pustaka (Tech Stack)

Frontend dibangun dengan arsitektur modern berbasis komponen yang memprioritaskan performa tinggi, aksesibilitas, responsivitas antarmuka di perangkat mobile dan desktop, serta *type safety* yang ketat:

```
+--------------------------------------------------------------------------+
|                     Next.js 16.4.5 (App Router + Turbopack)              |
+--------------------------------------------------------------------------+
|  React 19.3.0  |  TypeScript 5  |  Tailwind CSS v4  |  Lucide React Icons|
+--------------------------------------------------------------------------+
| State Management: React Context API (AuthContext, CartContext, Config)   |
| Networking & API: Native Fetch Service Layer + Bearer Auth Token         |
| Maps & Geocoding: OpenStreetMap Slippy Tiles + Nominatim Reverse Geocode |
| Payment Gateway : Midtrans Snap Client JS SDK                            |
+--------------------------------------------------------------------------+
```

### Rincian Pustaka & Alasan Pemilihan:

1. **Next.js 16.4.5 (App Router & Turbopack)**:
   - Menggunakan paradigma arsitektur App Router terbaru dengan pemisahan Server Components dan Client Components secara modular.
   - Pemanfaatan *Turbopack* untuk proses kompilasi dan build produksi yang sangat cepat.
   - *Static Page Generation* (SSG) dan *Partial Prerendering* (PPR) untuk kecepatan muat awal yang optimal.
2. **React 19.3.0**:
   - Mengadopsi standar React 19 terbaru (penggunaan `useSyncExternalStore`, kepatuhan aturan *React Hooks* mutakhir tanpa efek cascading render).
3. **TypeScript 5 (Strict Mode)**:
   - Menjamin seluruh antarmuka komponen, tipe payload request/response API, serta state context memiliki kontrak tipe yang jelas (*type-safe*), mencegah potensi *runtime error* di sisi browser.
4. **Tailwind CSS v4 (@tailwindcss/turbopack)**:
   - Desain responsif (*mobile-first*), sistem tokenisasi warna desain Masga Print Store (`--primary: #1677FF`, palet gradasi biru UMKM), dan utilitas animasi modern.
5. **Lucide React Icons**:
   - Ikonografi vektor SVG yang konsisten, ringan, dan modern untuk seluruh navigasi, tombol tindakan, dan indikator status.
6. **OpenStreetMap + MapLibre Engine / Web Mercator Engine**:
   - Peta interaktif penentuan alamat kirim pembeli menggunakan Slippy Map Tile berbasis kalkulasi proyeksi matematika Web Mercator mandiri dan *reverse geocoding* via OpenStreetMap Nominatim.
   - **Bebas biaya API key proprietary (seperti Google Maps API)**, tidak memiliki risiko kuota habis atau tagihan kartu kredit, serta bekerja cepat dan stabil.
7. **Midtrans Snap SDK**:
   - Integrasi pembayaran otomatis multi-saluran: QRIS dinamis dan Virtual Account (BCA, BNI, BRI, Mandiri).

---

## 3. Rincian Task yang Telah Dikerjakan

Berikut adalah daftar lengkap task backlog yang berhasil diselesaikan, diuji, dan diintegrasikan oleh **Mohammad Jefri Yusuf**:

```mermaid
flowchart TD
    subgraph Pembeli ["Alur Pengguna Pembeli (Customer Flow)"]
        A["PPL-01-04: Login & Register"] --> B["PPL-04-04: Beranda & Katalog"]
        B --> C["PPL-07-03: Keranjang Belanja"]
        C --> D["PPL-08-03: Checkout & Ongkir"]
        D --> E["PPL-09-03: Pembayaran Midtrans"]
        E --> F["PPL-10-03: Riwayat Pesanan"]
        F --> G["PPL-11-03: Detail Pesanan Pembeli"]
        B --> H["PPL-02-03-20: Profil & Alamat (OSM Map)"]
    end

    subgraph Admin ["Alur Panel Admin (Admin Flow)"]
        I["PPL-03-04: Login Admin & Guard"] --> J["Ringkasan Toko Dashboard"]
        J --> K["PPL-06-04: Kelola Produk & Varian"]
        J --> L["PPL-13-03: Daftar Pesanan Tab Status"]
        J --> M["PPL-17-03: Peringatan Stok Menipis"]
        J --> N["Pengaturan Toko & Jadwal Libur"]
    end
```

---

### A. Fitur Pembeli (Customer Facing)

#### 1. PPL-01-04: Mengembangkan Frontend Login & Registrasi Pembeli
- **Rute**: `/login`, `/daftar`, `/register`
- **Fitur & Implementasi**:
  - Formulir otentikasi interaktif dengan validasi format email, nomor telepon Indonesia, dan konfirmasi password.
  - Fitur toggle tampil/sembunyi password (*Show/Hide Password*) dengan ikon intuitif.
  - Integrasi login cepat Google Identity Services (Google OAuth / One-Tap).
  - Manajemen sesi login pembeli via `AuthContext`, penyimpanan token JWT aman di cookie/local storage.
  - Redirect cerdas: Jika pengguna sudah login, diarahkan otomatis ke halaman yang dituju sebelumnya.

#### 2. PPL-02-03-20: Mengembangkan Frontend Profil & Alamat Pembeli
- **Rute**: `/profil`
- **Fitur & Implementasi**:
  - Formulir data profil (Nama Lengkap, Email, Nomor Telepon WhatsApp aktif).
  - **Perbaikan UI Khusus**: Mengatasi masalah teks nama pengguna yang panjang agar tidak melebihi kontainer kartu profil (*card overflow fix*) menggunakan `break-words`, `min-w-0`, dan pembatasan grid layout.
  - Manajemen Buku Alamat Pengiriman (Tambah, Edit, Hapus, Jadikan Alamat Utama).
  - **Komponen Interaktif Peta Lokasi (`AddressLocationPicker.tsx`)**:
    - Peta penunjuk titik lokasi pengiriman interaktif berbasis OpenStreetMap.
    - Pengguna dapat menggeser pin peta atau menekan tombol *"Gunakan Lokasi Saat Ini"* (Geolocation API).
    - Otomatis melakukan *reverse geocoding* untuk mendeteksi nama jalan, kelurahan/desa, kecamatan, kota/kabupaten, provinsi, dan kode pos secara otomatis.

#### 3. PPL-04-04: Mengembangkan Frontend Beranda & Katalog Produk
- **Rute**: `/` (dengan anchor `#katalog` dan `#cara-pesan`)
- **Fitur & Implementasi**:
  - Hero Banner Carousel promosi produk stiker UMKM dengan gradasi warna menarik.
  - Katalog Produk interaktif: Filter kategori stiker (Vinyl, Kertas Kraft, Hologram, Stiker Label Kemasan), kolom pencarian instan (*real-time search query*), dan kartu produk ber-efek hover kontur die-cut stiker.
  - Section panduan langkah pemesanan (*Cara Pesan*) dari pemilihan desain, checkout, hingga pengiriman.
  - Floating WhatsApp Help Desk untuk konsultasi cetak kilat.

#### 4. PPL-05-03: Mengembangkan Frontend Detail Produk & Konfigurator Kustom
- **Rute**: `/produk/[id]`
- **Fitur & Implementasi**:
  - **Floating Action Bar Mobile & Informasi Harga Lebih Besar**:
    - Bilah aksi cepat melayang (*floating conversion bar*) di mobile dengan margin menjauh dari bingkai layar (`bottom-3.5 left-3.5 right-3.5`).
    - Penampilan informasi harga dibuat jauh lebih besar dan kontras berdampingan dengan tombol *"Tambah Keranjang"*.
  - **Modul Crop & Manipulasi Gambar Interaktif (`DesignUploader.tsx`)**:
    - Kontrol slider responsif lengkap: Slider Zoom (1.0× – 3.0×), Slider Posisi Horizontal (Kiri ↔ Kanan), Slider Posisi Vertikal (Atas ↔ Bawah), serta tombol *"Pusatkan ke Tengah"*.
    - Dukungan pemotongan bentuk stiker: Bulat (*Circle*) dan Kotak (*Square*) dengan pilihan rasio aspek (Asli, 1:1, 4:3, 3:4).
    - **Proteksi Penutupan Modal**: Jika pengguna mengklik di area luar pop-up crop, dialog crop tertutup dan langsung memicu pop-up konfirmasi pembatalan yang menutupi seluruh layar (*full-screen backdrop overlay*), mencegah kehilangan perubahan tanpa persetujuan.
    - Penguncian scroll latar belakang (*body scroll lock*) saat modal crop aktif.

#### 5. PPL-07-03: Mengembangkan Frontend Keranjang Belanja
- **Rute**: `/keranjang`
- **Fitur & Implementasi**:
  - Tabel ringkasan item belanja stiker dengan kalkulasi otomatis subtotal dan jumlah kuantitas.
  - **Pemisahan Item Keranjang Berdasarkan Varian & Bahan**:
    - Memisahkan item ke baris berbeda saat produk yang sama dipilih dengan ukuran varian berbeda ataupun dengan **pilihan bahan (material) yang berbeda** (misal: *Vinyl Glossy*, *Vinyl Doff / Matte*, *Kertas Kraft*, *Hologram Rainbow*).
    - Menampilkan lencana (*badge*) spesifikasi bahan dan varian pada masing-masing item keranjang belanja.
  - **Checkout Sesuai Produk yang Dipilih (Selective Checkout)**:
    - Fitur checkbox pilihan item (Pilih Semua / Pilih Parsial).
    - Tombol *Lanjut ke Checkout* secara dinamis hanya meneruskan ID item yang dicentang melalui URL parameter (`/checkout?items=...`) dan `sessionStorage`.
    - Item keranjang yang tidak dicentang tetap aman tersimpan di dalam keranjang untuk transaksi berikutnya.
  - Dukungan penyimpanan hybrid: Mendukung keranjang offline (*Guest Cart*) via `localStorage` dan otomatis sinkron dengan database backend saat login.

#### 5. PPL-08-03: Mengembangkan Frontend Checkout, Catatan & Ongkos Kirim
- **Rute**: `/checkout`
- **Fitur & Implementasi**:
  - **Dukungan Checkout Produk Terpilih**: Halaman checkout secara cerdas menyaring dan hanya menampilkan item stiker yang dipilih dari keranjang, termasuk kalkulasi berat paket dan subtotal khusus item terpilih.
  - Pemilihan alamat pengiriman aktif dari daftar buku alamat pembeli.
  - Pemilihan kurir ekspedisi (JNE, POS Indonesia, TIKI) beserta kalkulasi estimasi ongkos kirim real-time (API RajaOngkir & fallback internal UMKM).
  - Kolom catatan khusus pemesan untuk instruksi pemotongan atau catatan cetak stiker.
  - Rincian ringkasan biaya: Subtotal pesanan, potongan diskon otomatis (*Best-Price Guarantee*), ongkos kirim, dan grand total.

#### 6. PPL-09-03: Mengembangkan Frontend Pembayaran
- **Rute**: `/pembayaran/[orderId]`
- **Fitur & Implementasi**:
  - Integrasi Midtrans Snap untuk pembayaran digital tanpa repot.
  - Mendukung metode QRIS (bisa discan dengan seluruh e-wallet & mobile banking: GoPay, OVO, Dana, BCA Mobile, Livin, dll.) serta Virtual Account Bank resmi (BCA, BNI, BRI, Mandiri).
  - Countdown timer batas waktu pembayaran serta tombol cek status pembayaran real-time.

#### 7. PPL-10-03: Mengembangkan Frontend Riwayat Pesanan Pembeli
- **Rute**: `/pesanan`
- **Fitur & Implementasi**:
  - Tab navigasi status pesanan: Semua, Menunggu Pembayaran, Diproses, Dikirim, Selesai, Dibatalkan.
  - Kartu riwayat pesanan informatif mencakup nomor invoice, tanggal order, thumbnail stiker, total pembayaran, dan badge status berwarna.
  - Aksi cepat: Tombol *"Bayar Sekarang"* untuk pesanan pending, tombol *"Lihat Detail"*, dan tombol *"Batalkan Pesanan"*.

#### 8. PPL-11-03: Mengembangkan Frontend Detail Pesanan Pembeli
- **Rute**: `/pesanan/[id]`
- **Fitur & Implementasi**:
  - Pelacakan alur progres pesanan (*Timeline Status Tracker*) dari pembayaran diterima, pesanan dicetak, diserahkan ke kurir, hingga selesai.
  - Rincian lengkap produk stiker, jenis bahan material, dimensi ukuran, kuantitas, dan tautan pratinjau berkas desain yang diunggah.
  - Rincian informasi pengiriman (nama penerima, alamat lengkap, kurir, dan nomor resi pengiriman).

---

### B. Fitur Pengelola Toko (Admin Facing)

#### 9. PPL-03-04: Mengembangkan Frontend Login Admin & Panel Terisolasi
- **Rute**: `/officemsga/login`, `/officemsga`
- **Fitur & Implementasi**:
  - Halaman login admin independen yang terisolasi dari flow umum pembeli.
  - Route Guard (`isAdmin` check) yang melindungi seluruh modul `/officemsga/*` dari akses pengguna biasa/pembeli.
  - Tampilan tata letak admin modern dengan sidebar kiri tetap (*fixed sidebar*) dan area konten utama yang bersih.

#### 10. PPL-06-04: Mengembangkan Frontend Kelola Produk Admin
- **Rute**: `/officemsga/produk`
- **Fitur & Implementasi**:
  - Manajemen katalog produk cetak: Tambah produk baru, edit deskripsi/gambar, dan kelola varian.
  - Form manajemen varian stiker (label ukuran, panjang x lebar dalam mm, estimasi berat gram, harga satuan, dan kuota stok).
  - Unggah foto produk terintegrasi dengan CDN Cloudinary dengan pratinjau instan.

#### 11. PPL-13-03: Mengembangkan Frontend Daftar Pesanan Tab Status di Admin
- **Rute**: `/officemsga/pesanan`
- **Fitur & Implementasi**:
  - Dashboard manajemen pesanan masuk UMKM dengan tabulasi status operasional:
    - *Semua Pesanan*
    - *Menunggu Pembayaran*
    - *Perlu Diproses / Siap Cetak*
    - *Sedang Dikirim*
    - *Pesanan Selesai*
    - *Pesanan Dibatalkan*
  - Fitur perbarui status pesanan dalam satu klik (misal: memindahkan status dari diproses ke dikirim).
  - Modal input nomor resi pengiriman kurir ekspedisi.
  - Akses pratinjau dan unduh berkas desain custom yang dikirimkan oleh pembeli untuk dicetak di mesin percetakan.

#### 12. PPL-17-03: Mengembangkan Frontend Peringatan Stok Menipis
- **Rute**: `/officemsga/peringatan-stok`
- **Fitur & Implementasi**:
  - Monitoring visual stok stiker yang menipis (di bawah batas ambang aman/stok kritis).
  - Filter status peringatan (belum dibaca / sudah ditinjau).
  - Aksi penyesuaian stok kilat agar operasional produksi tidak terhambat.

---

### C. Penyempurnaan Navigasi Global & UX (*Refinement*)

#### 13. Animasi Garis Navigasi Mulus (*Smooth Sliding Indicator Bar*)
- **Komponen**: `Navbar.tsx` & `globals.css`
- **Penyempurnaan yang Dibuat**:
  - **Garis Meluncur Halus**: Mengganti sistem render garis statis per item dengan satu indikator geser tunggal (*single sliding indicator track*) berbasis referensi DOM dan properti `transition: all 300ms ease-out`. Ketika pengguna berpindah dari **Beranda** ke **Katalog** atau ke **Cara Pesan**, garis biru meluncur secara horizontal secara elegan mengikuti lebar teks menu tujuan.
  - **Scroll Spy Cerdas Tanpa Flicker**: Dilengkapi pengunci scroll manual (`lockManualScroll`) berdurasi 850ms sehingga saat pengguna mengklik menu, event scroll halaman tidak bertabrakan dengan animasi perpindahan tab.
  - **Smooth Anchor Scrolling**: Konfigurasi global `scroll-behavior: smooth` dan `scroll-padding-top: 5.5rem` pada elemen HTML agar lompatan halaman tidak terpotong oleh tinggi navbar (80px).
  - **Navigasi Mobile Responsif**: Tampilan menu ponsel (*mobile drawer*) dilengkapi ikon tematik di setiap menu serta *pill indicator* aktif (`border-l-4 border-[#1183BA]` + `bg-[#E7F8FF]`).

#### 14. Peningkatan Visual Panel Pengelola Admin
- **Komponen**: `AdminSidebar.tsx` & `officemsga/layout.tsx`
- **Penyempurnaan yang Dibuat**:
  - Tampilan item navigasi aktif admin menggunakan gradasi biru elegan (`from-[#1677FF] to-[#2589FF]`) dan titik indikator putih menyala (*glowing white dot*).
  - Radar *ping animation* berkedip warna merah pada tombol notifikasi pesanan masuk saat terdapat order baru yang belum dibaca admin.
  - Header bar atas admin yang bersih dilengkapi *breadcrumb* nama halaman aktif dan tombol pintas *"Lihat Toko Publik"* untuk mempermudah pengujian tampilan toko pembeli.

---

## 4. Struktur Direktori Hasil Pengerjaan

```text
fe-masga/src/
├── app/
│   ├── globals.css                       # Tokens tema Masga, scroll-behavior: smooth, scroll-padding
│   ├── layout.tsx                        # Root layout Next.js
│   ├── page.tsx                          # [PPL-04-04] Beranda & Katalog Produk
│   ├── login/page.tsx                    # [PPL-01-04] Login Pembeli
│   ├── daftar/page.tsx                   # [PPL-01-04] Registrasi Pembeli
│   ├── profil/page.tsx                   # [PPL-02-03-20] Halaman Profil & Alamat Pembeli
│   ├── keranjang/page.tsx                # [PPL-07-03] Keranjang Belanja Pembeli
│   ├── checkout/page.tsx                 # [PPL-08-03] Checkout, Alamat & Ongkir
│   ├── pembayaran/[orderId]/page.tsx     # [PPL-09-03] Pembayaran Digital Midtrans
│   ├── pesanan/page.tsx                  # [PPL-10-03] Riwayat Pesanan Pembeli
│   ├── pesanan/[id]/page.tsx             # [PPL-11-03] Detail Status & Berkas Pesanan
│   └── officemsga/                       # [PPL-03-04] Area Panel Admin
│       ├── layout.tsx                    # Layout Admin (Breadcrumb, Status Toko, Shortcut)
│       ├── page.tsx                      # Dashboard Ringkasan Toko
│       ├── login/page.tsx                # Form Login Admin Terisolasi
│       ├── produk/page.tsx               # [PPL-06-04] Kelola Katalog & Varian Produk
│       ├── pesanan/page.tsx              # [PPL-13-03] Daftar Pesanan Tab Status Admin
│       ├── peringatan-stok/page.tsx      # [PPL-17-03] Peringatan Stok Rendah
│       └── pengaturan-toko/page.tsx      # Pengaturan Jadwal Libur & Operasional
├── components/
│   ├── ui/
│   │   ├── Navbar.tsx                    # Navigasi sticky, sliding indicator, responsive mobile
│   │   ├── Footer.tsx                    # Footer branding & kontak UMKM Masga
│   │   ├── Logo.tsx                      # Logo resmi vektor SVG Masga Print Store
│   │   ├── Button.tsx                    # Komponen tombol reusable berbagai varian
│   │   └── TextInput.tsx                 # Input formulir reusable
│   ├── admin/
│   │   ├── AdminSidebar.tsx              # Sidebar navigasi admin responsif + notifikasi ping
│   │   └── ProductFormModal.tsx          # Modal CRUD produk dan varian stiker
│   └── catalog/
│       ├── HeroCarousel.tsx              # Banner promo carousel beranda
│       └── ProductCard.tsx               # Kartu produk stiker dengan white contour die-cut
├── context/
│   ├── AuthContext.tsx                   # Manajemen sesi JWT, Google Login, Role Guard
│   └── CartContext.tsx                   # State keranjang belanja (pemisahan varian & bahan)
├── features/
│   ├── account/components/
│   │   ├── ProfileSettings.tsx           # Form profil (overflow text wrap protection)
│   │   └── AddressLocationPicker.tsx     # Peta interaktif OpenStreetMap Slippy Tiles
│   ├── checkout/components/
│   │   └── CheckoutItemsReview.tsx       # Ringkasan item checkout + badge bahan stiker
│   └── cart/components/
│       └── CartItemRow.tsx               # Baris keranjang dengan label bahan & varian
└── services/                             # Lapisan integrasi API (Fetch Service Layer)
    ├── authService.ts
    ├── cartService.ts
    ├── checkoutService.ts
    ├── orderService.ts
    ├── productAdminService.ts
    └── stockAlertService.ts
```

---

## 5. Ringkasan Kualitas Kode & Pengujian

Seluruh kode frontend telah diverifikasi menggunakan pengujian terotomatisasi standar industri:

1. **Linting (ESLint 9 + React 19 Rules)**:
   ```powershell
   cd fe-masga
   npm run lint
   ```
   **Hasil**: `✔ No ESLint warnings or errors` (0 warning, 0 error).
2. **Kompilasi TypeScript & Build Next.js (Turbopack)**:
   ```powershell
   cd fe-masga
   npm run build
   ```
   **Hasil**: **100% Berhasil**, seluruh 26 rute aplikasi berhasil dikompilasi ke halaman statis (*Static*) dan dinamis (*Partial Prerendering*).
3. **Integritas Backend (`be-masga`)**:
   - Seluruh task pengerjaan frontend **tidak merusak ataupun memodifikasi file backend** di luar lingkup yang disepakati.

---

*Laporan dokumentasi ini disusun sebagai bukti pengerjaan teknis modul antarmuka pengguna (Frontend) pada proyek Masga Print Store oleh **Mohammad Jefri Yusuf**.*
