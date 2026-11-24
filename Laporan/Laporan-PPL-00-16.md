# Laporan Praproduksi Video Iklan dan Branding Aplikasi (Skrip & Storyboard)

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-00-16 · Issue #158 |
| **Judul Tugas** | Praproduksi Video (Skrip & Storyboard) |
| **Nama Proyek** | Masga Print Store (E-Commerce UMKM Percetakan Stiker) |
| **Mitra UMKM** | Masga Printing |
| **Peran** | Dokumentasi & Branding |
| **Tanggal Pengerjaan** | 23 November 2026 |
| **Keterkaitan Luaran** | Poin 6.2 Panduan Spesifikasi Tugas Proyek PPL (Video Iklan/Branding 1–2 Menit) |

---

## 1. Latar Belakang dan Tujuan

Berdasarkan *Panduan Spesifikasi Tugas Proyek Mata Kuliah Proyek Perangkat Lunak (PPL)* Poin 6.2, setiap tim pengembang diwajibkan menghasilkan luaran berupa **Video Iklan / Branding Aplikasi** berdurasi 1–2 menit dalam format landscape (16:9) yang diunggah ke YouTube.

Tahap **Praproduksi Video (PPL-00-16)** ini dilaksanakan untuk merancang fondasi konseptual, naskah narasi (*script*), serta rancangan adegan per adegan (*storyboard*) sebelum melangkah ke tahap produksi dan penyuntingan (PPL-00-17). Perencanaan ini memastikan seluruh kriteria penilaian terpenuhi secara komprehensif, mencakup identitas produk, permasalahan nyata mitra UMKM, demonstrasi antarmuka aplikasi, integrasi API pembayaran & pengiriman, hingga komponen komputasional cerdas.

---

## 2. Spesifikasi Teknis Video

* **Judul Video:** Masga Print Store: Solusi Cerdas Cetak Stiker UMKM Tanpa Antre
* **Durasi Target:** Tepat 2 Menit (120 Detik) + 8 Detik Outro Kredit Kelompok (Total: 128 Detik)
* **Format Rasio:** Landscape 16:9 (Resolusi Full HD 1080p, 1920 × 1080 piksel, 60 fps)
* **Target Distribusi:** YouTube (Public / Unlisted)
* **Target Audiens:** Pelaku UMKM (bisnis kuliner, botol minuman, kemasan produk), mahasiswa, kreator merchandise, dan masyarakat umum.
* **Gaya & Nada (*Tone*):** Modern, energik, profesional, bersahabat (*commercial tech video*).
* **Audio Voiceover:** Narasi suara profesional (Bahasa Indonesia) dengan artikulasi jelas, ramah, dan meyakinkan.
* **Musik Latar (BGM):** Musik instrumental bertema *Corporate Upbeat Tech* (bebas hak cipta / *royalty-free*).

---

## 3. Strategi Alur Kerja & Pipeline Produksi Video

Untuk menghasilkan video promosi produk yang profesional, jelas, dan memenuhi spesifikasi teknis mata kuliah PPL, tim menyusun alur kerja produksi multimedia standar sebagai berikut:

```mermaid
flowchart TD
    A["1. Praproduksi (PPL-00-16)<br/>Riset Kebutuhan, Skrip & Storyboard"] --> B["2. Produksi Audio<br/>Perekaman Voiceover & Sound Effects"]
    A --> C["3. Produksi Visual B-Roll<br/>Footage Sinematik Produk & Suasana"]
    A --> D["4. Produksi Antarmuka Web<br/>Tangkapan Layar Penuh & Rekaman UI"]
    B --> E["5. Pascaproduksi & Editing (PPL-00-17)<br/>Editing Assembly, Keyframe Motion, Subtitle"]
    C --> E
    D --> E
    E --> F["Video Final YouTube 1080p<br/>(Luaran 6.2 PPL)"]
```

1. **Tahap Praproduksi:** Menyusun struktur pesan persuasif (*Problem – Solution – Features Showcase – Computational Advantage – Call to Action*), membedah kebutuhan durasi per scene, dan menetapkan teks di layar (*on-screen text*).
2. **Tahap Produksi Audio (Voiceover):** Memproduksi naskah sulih suara (*voiceover*) berkarakter komersial ramah dengan tempo stabil, dipadukan dengan efek suara (*click pop*, *whoosh*, *success chime*) untuk mempertegas aksi di layar.
3. **Tahap Footage Sinematik (B-Roll):** Menyiapkan cuplikan visual pendukung untuk membangun empati masalah (suasana antrean konvensional) dan keunggulan fisik produk (mesin cetak berkecepatan tinggi, stiker tahan air, paket rapi).
4. **Tahap Visual Antarmuka Asli (UI Capture):** Mengambil rekaman dan tangkapan layar penuh (*Full Size Screenshot*) antarmuka aplikasi Masga Print Store asli, kemudian diolah menggunakan teknik *Device Mockup* dan *Keyframe Pan & Zoom* agar visual web tampil 100% akurat, dinamis, dan jernih pada resolusi 1080p.
5. **Tahap Pascaproduksi:** Melakukan perakitan (*assembly*) seluruh aset pada software video editor, sinkronisasi ketukan audio dengan pemotongan klip, penambahan subtitle dinamis (*captions*), dan penambahan grafis outro kredit tim.

---

## 4. Naskah Voiceover Lengkap (Durasi 2 Menit)

Naskah narasi disusun secara sistematis dengan durasi proporsional 120 detik:

```text
[00:00 - 00:20] (Hook & Masalah Nyata UMKM)
Bagi para pelaku usaha dan pembeli, memesan stiker custom sering kali melelahkan. Harus datang ke percetakan, antre berjam-jam, belum lagi risiko file tertukar dan biaya ongkir yang harus dihitung manual lewat chat. Di sisi UMKM percetakan, pencatatan manual sering memicu selisih stok dan orderan yang terlewat.

[00:20 - 00:35] (Solusi & Pengenalan Masga Print Store)
Kini hadir solusinya. Kenalkan, Masga Print Store! Platform e-commerce inovatif yang mentransformasi percetakan stiker UMKM menjadi serba digital, cepat, dan transparan, langsung dari browser Anda.

[00:35 - 00:55] (Fitur Utama: Katalog, Upload Desain & API Pengiriman)
Melalui Masga Print Store, pelanggan dapat dengan mudah menjelajahi katalog stiker—mulai dari vinyl tahan air, hologram premium, hingga label kemasan kraft ramah lingkungan. Cukup upload file desain Anda, sistem akan memvalidasinya secara instan. Berkat integrasi API Pengiriman, perkiraan ongkos kirim ke seluruh Indonesia langsung terhitung otomatis saat checkout!

[00:55 - 01:15] (Integrasi API Pembayaran Digital Sandbox)
Tidak perlu repot kirim bukti transfer manual via WhatsApp. Masga Print Store terintegrasi langsung dengan payment gateway digital. Pembeli dapat membayar secara aman melalui QRIS, transfer bank otomatis, maupun e-wallet, dengan status pembayaran yang langsung terkonfirmasi seketika.

[01:15 - 01:35] (Komponen Komputasional Cerdas: Rule-Based System)
Tak hanya mudah bagi pembeli, Masga Print Store dilengkapi komponen komputasional cerdas berbasis aturan atau Rule-Based System. Sistem secara otomatis memperingatkan admin saat stok bahan baku menipis, membatalkan pesanan kedaluwarsa secara mandiri, serta menghitung potongan diskon belanja grosir secara presisi.

[01:35 - 01:50] (Kualitas Produk & Pelacakan Pesanan Real-Time)
Pesanan diproduksi dengan standar mesin cetak modern yang tajam, presisi, dan tahan lama. Pembeli pun dapat memantau status pengerjaan mulai dari 'Diproses', 'Dicetak', hingga 'Dikirim' secara real-time dari menu riwayat pesanan.

[01:50 - 02:00] (Call to Action)
Digitalisasikan kebutuhan cetak stiker bisnis Anda bersama Masga Print Store. Cetak mudah, bisnis melangkah! Kunjungi website kami sekarang juga.
```

---

## 5. Tabel Storyboard Terinci (Scene by Scene)

| No. Scene | Durasi & Waktu | Sumber Visual | Deskripsi Visual & Arah Gerak Kamera | Teks di Layar (On-Screen Text) | Audio Narasi (Voiceover) & SFX |
|:---:|:---:|---|---|---|---|
| **01** | `00:00 - 00:10` *(10s)* | Footage B-Roll Sinematik | *Medium close-up:* Pemilik bisnis muda tampak lelah memegang laptop dan berkas di antrean percetakan konvensional yang padat. Kamera melakukan *dolly in* perlahan. | • *Antre Berjam-jam?*<br>• *Proses Masih Manual?* | **VO:** *"Bagi para pelaku usaha dan pembeli, memesan stiker custom sering kali melelahkan..."*<br>SFX: Suara bising antrean & helaan napas |
| **02** | `00:10 - 00:20` *(10s)* | Footage B-Roll Sinematik | *Close-up shot:* Tumpukan nota kertas berantakan dan lembaran stiker salah potong. Layar ponsel menampilkan chat pesan pembeli yang menumpuk. | • *File Tertukar?*<br>• *Stok Sering Selisih?* | **VO:** *"Harus datang ke percetakan... Di sisi UMKM percetakan, pencatatan manual sering memicu selisih stok..."*<br>SFX: Suara transisi *whoosh* cepat |
| **03** | `00:20 - 00:35` *(15s)* | Motion Graphic & Mockup | Transisi kilat warna biru `#1677FF`. Muncul Logo resmi Masga Print Store bergradasi, bertransformasi ke mockup laptop modern yang memuat halaman Beranda aplikasi. | • **Masga Print Store**<br>• *Solusi Cetak Stiker UMKM Modern* | **VO:** *"Kini hadir solusinya. Kenalkan, Masga Print Store! Platform e-commerce inovatif..."*<br>BGM: Musik ceria bersemangat (*upbeat tech*) mulai naik |
| **04** | `00:35 - 00:45` *(10s)* | Tangkapan Layar UI Asli | Animasi scrolling halus halaman Katalog Produk (`/#katalog`). Kamera memperbesar varian produk: *Stiker Vinyl Glossy*, *Hologram*, dan *Label Kraft*. | • *Katalog Produk Lengkap*<br>• *Pilihan Bahan Berkualitas* | **VO:** *"Melalui Masga Print Store, pelanggan dapat dengan mudah menjelajahi katalog stiker..."*<br>SFX: Efek klik mouse lembut |
| **05** | `00:45 - 00:55` *(10s)* | Tangkapan Layar UI Asli | Kursor memilih opsi stiker, mengklik tombol *Upload Desain*, lalu beralih ke form checkout dengan kalkulasi ongkir otomatis berbasis kurir pilihan. | • **Upload Desain Instan**<br>• **Integrasi API Pengiriman Otomatis** | **VO:** *"Cukup upload file desain Anda... Berkat integrasi API Pengiriman, perkiraan ongkos kirim langsung terhitung otomatis!"*<br>SFX: Suara kalkulasi data *pop* |
| **06** | `00:55 - 01:15` *(20s)* | Tangkapan Layar UI Asli | Tampilan modal *Payment Gateway* (Sandbox Midtrans). Memilih metode QRIS dan Virtual Account, disusul perubahan status otomatis menjadi *Sudah Dibayar*. | • **Integrasi API Pembayaran Digital**<br>• *QRIS, Virtual Account & E-Wallet*<br>• *Verifikasi Transaksi Seketika* | **VO:** *"Tidak perlu repot kirim bukti transfer manual via WhatsApp... status pembayaran yang langsung terkonfirmasi seketika."*<br>SFX: Suara denting sukses (*success chime*) |
| **07** | `01:15 - 01:35` *(20s)* | Tangkapan Layar UI Asli | Tampilan Dashboard Admin (`/officemsga`): Menyorot kartu peringatan stok merah (*Restock Alert: Stok $\le$ 5*), modal restok cepat, dan aturan diskon kuantiti grosir. | • **Komponen Komputasional Cerdas**<br>• *Rule-Based System: Peringatan Stok & Diskon*<br>• *Efisiensi Manajemen UMKM* | **VO:** *"Tak hanya mudah bagi pembeli, Masga Print Store dilengkapi komponen komputasional cerdas berbasis aturan..."*<br>SFX: Suara notifikasi digital |
| **08** | `01:35 - 01:50` *(15s)* | Footage B-Roll + UI Asli | Klip 1: Mesin digital cutting memotong lembaran stiker dengan presisi.<br>Klip 2: Halaman Riwayat Pesanan pembeli dengan bilah progres status *'Sedang Dikirim'*.<br>Klip 3: Tangan menempel stiker premium pada kemasan kopi botol. | • *Presisi Mesin Modern*<br>• *Lacak Status Pesanan Real-Time* | **VO:** *"Pesanan diproduksi dengan standar mesin cetak modern yang tajam... Pembeli pun dapat memantau status pengerjaan secara real-time..."*<br>SFX: Desir mesin cetak halus |
| **09** | `01:50 - 02:00` *(10s)* | Footage B-Roll + Branding Card | Kurir menyerahkan paket berstiker logo Masga kepada pembeli yang tersenyum. Transisi ke kartu penutup berlatar biru berisi logo, slogan, dan tautan platform web. | • **Masga Print Store**<br>• *"Cetak Mudah, Bisnis Melangkah"*<br>• `masgaprinting.com` | **VO:** *"Digitalisasikan kebutuhan cetak stiker bisnis Anda bersama Masga Print Store... Kunjungi website kami sekarang juga!"*<br>BGM: Mencapai klimaks nada ceria |
| **10** | `02:00 - 02:08` *(8s)* | Grafis Teks Statis (Outro) | Layar putih bersih menampilkan identitas kelompok, susunan anggota, dosen pengampu, dan institusi kampus sesuai regulasi PPL Poin 6.2. | *Teks Kredit Resmi Kelompok (Lihat Bab 6)* | BGM: Penurunan volume bertahap (*fade out*) hingga selesai |

---

## 6. Format Teks Kredit Penutup Wajib (Outro Credit - Scene 10)

Sesuai ketentuan Bagian 6.2 Panduan Spesifikasi PPL, akhir video wajib menampilkan informasi tim pengembang:

```text
======================================================================
              MATA KULIAH PROYEK PERANGKAT LUNAK (PPL)
                 SEMESTER GANJIL TAHUN AJARAN 2026/2027
   Tema: E-Commerce untuk UMKM dengan Integrasi API Pembayaran & Pengiriman
======================================================================

Nama Produk      : Masga Print Store
Mitra UMKM       : Masga Printing (Percetakan Stiker Custom)
Platform Aplikasi: https://github.com/andik/MasgaPrintingStore

SUSUNAN TIM PENGEMBANG (KELOMPOK PPL):
• Mohammad Jefri Yusuf      - Frontend Developer
• Moh. Rafif Zaki           - QA & Software Tester
• Moh Nashrun Yasir         - Product Owner / System Analyst
• Saiful Rijal              - Backend Developer
• Moh. Ainur Ilyas Akbar    - UI/UX Designer & Dokumentasi SRS
• M. Andhika Erdy Rabbani   - Dokumentasi & Branding (Video Producer / QA)

Dosen Pengampu   : FIFIN AYU MUFARROHA S.Kom., M.Kom
Program Studi    : Teknik Informatika
Fakultas / Kampus: Universitas Trunodjoyo Madura
======================================================================
```

---

## 7. Rencana Tindak Lanjut Produksi (PPL-00-17)

Tahap berikutnya adalah eksekusi **Produksi & Editing Video Iklan/Branding (PPL-00-17)** yang dijadwalkan pada 24–27 November 2026:
1. **Produksi Audio Voiceover:** Perekaman naskah Bab 4 dengan tempo dan artikulasi standar sulih suara komersial untuk menghasilkan berkas audio jernih.
2. **Pengambilan Aset Visual:**
   * Pengumpulan footage B-roll sinematik pendukung suasana dan mesin percetakan.
   * Pengambilan tangkapan layar penuh (*Full Size Screenshot*) dan perekaman layar antarmuka modul Next.js Masga Print Store (`/`, `/checkout`, `/officemsga`).
3. **Penyuntingan & Final Assembly di Video Editor:**
   * Sinkronisasi ketukan narasi audio dengan potongan klip visual.
   * Penerapan animasi *Keyframe Pan-Zoom* pada tangkapan layar antarmuka agar tampak dinamis.
   * Penambahan efek suara (*click pop*, *whoosh*, *success chime*) dan instrumen musik latar.
   * Pembuatan takarir otomatis (*Auto-Captions*) dan slide kredit penutup.
4. **Penerbitan:** Mengekspor video ke format MP4 1080p 60fps dan mengunggahnya ke YouTube sebagai pemenuhan luaran akhir proyek.
