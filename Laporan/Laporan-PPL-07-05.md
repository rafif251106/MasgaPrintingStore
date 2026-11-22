# LAPORAN QUALITY ASSURANCE (QA)

## Pengujian Fitur Keranjang Belanja -- Masga Print Store

| Informasi | Detail |
|---|---|
| ID Tugas | PPL-07-05 |
| Fitur | Keranjang Belanja (Shopping Cart) |
| Tanggal Pengujian | 11 November 2026 |
| Platform | Masga Print Store |
| URL Pengujian | `http://localhost:3000/keranjang` |
| Browser | Google Chrome |
| Jenis Pengujian | Functional Testing dan UI Testing |
| Status Keseluruhan | **6 Pass dan 1 Fail** |

------------------------------------------------------------------------

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian kualitas terhadap fitur
**Keranjang Belanja (Shopping Cart)** pada platform e-commerce Masga
Print Store.

Pengujian bertujuan memastikan halaman keranjang dapat diakses dan
komponen utamanya ditampilkan dengan baik, serta fungsi pengelolaan
produk berjalan sesuai kebutuhan pengguna sebelum melanjutkan ke proses
checkout.

Aspek yang menjadi fokus pengujian meliputi:

1. Akses halaman keranjang belanja.
2. Tampilan keranjang kosong.
3. Informasi akun pengguna.
4. Tampilan katalog produk.
5. Pengubahan kuantitas produk.
6. Penghapusan produk dari keranjang.
7. Akses halaman checkout.

Halaman checkout menampilkan pesan **404 — This page could not be found**.

------------------------------------------------------------------------

## 2. Hasil Pengujian (Test Results)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Bukti |
|---|---|---|---|---|---|
| TC-01 | Akses halaman keranjang | Halaman `/keranjang` dapat dibuka. | Halaman **Keranjang Belanja** berhasil dibuka. | **Pass** | [B01](#b01-keranjang-kosong-setelah-login) |
| TC-02 | Tampilan keranjang kosong | Halaman menampilkan ilustrasi, informasi keranjang kosong, dan tombol untuk mulai belanja. | Tampil ilustrasi tas belanja, pesan **Keranjang Belanja Anda Masih Kosong**, tombol **Mulai Belanja Stiker**, dan **Lihat Profil & Alamat**. | **Pass** | [B01](#b01-keranjang-kosong-setelah-login) |
| TC-03 | Informasi akun pengguna | Navigasi menampilkan informasi akun yang sedang login. | Navbar menampilkan nama **Nasrun** dan ikon profil. | **Pass** | [B01](#b01-keranjang-kosong-setelah-login) |
| TC-04 | Tampilan katalog produk | Katalog menampilkan gambar, nama, kategori, harga, dan tombol aksi keranjang. | Katalog menampilkan produk Sticker Transparan Bening, Sticker Hologram Pelangi, Label Kemasan Kraft, dan Sticker Vinyl Premium. Ikon keranjang tampil pada kartu produk. | **Pass** | [B03](#b03-katalog-produk) |
| TC-06 | Pengubahan kuantitas produk | Pembeli dapat menambah dan mengurangi jumlah produk. | Penguji berhasil menambah dan mengurangi jumlah produk. | **Pass** | Catatan penguji dan [B05](#b05-perubahan-jumlah-produk) |
| TC-07 | Penghapusan produk | Pembeli dapat menghapus produk dari keranjang. | Produk berhasil dihapus dari keranjang. | **Pass** | Catatan penguji, [B06](#b06-konfirmasi-pengosongan-keranjang), dan [B02](#b02-keranjang-setelah-dikosongkan) |
| TC-09 | Akses halaman checkout | Halaman `/checkout` dapat dibuka. | URL `localhost:3000/checkout` menampilkan **404 — This page could not be found**. | **Fail** | Catatan pengujian |

------------------------------------------------------------------------

## 3. Analisis dan Penjelasan Hasil Pengujian

### 3.1 Akses Halaman dan Tampilan Keranjang Kosong (TC-01, TC-02, TC-03)

Berdasarkan screenshot B01, halaman Keranjang Belanja berhasil diakses
melalui browser Google Chrome dengan alamat `localhost:3000/keranjang`.

Halaman menampilkan komponen utama sebagai berikut:

-   **Navbar:** Logo Masga Print Store, menu Beranda, Katalog, Cara
    Pesan, kolom pencarian, ikon keranjang, dan informasi akun.
-   **Breadcrumb:** Navigasi Beranda / Keranjang Belanja.
-   **Judul halaman:** "Keranjang Belanja" beserta deskripsi singkat.
-   **Empty state:** Ilustrasi keranjang kosong dan teks "Keranjang
    Belanja Anda Masih Kosong".
-   **Tombol aksi:** "Mulai Belanja Stiker" dan "Lihat Profil & Alamat".

Tampilan tersebut memberikan informasi kepada pengguna bahwa belum ada
produk yang berada di keranjang.

### 3.2 Tampilan Katalog Produk (TC-04)

Berdasarkan screenshot B03, halaman katalog menampilkan produk-produk
Masga Print Store. Informasi yang terlihat pada kartu produk meliputi
gambar, nama produk, kategori, deskripsi singkat, harga, rating, dan
tombol ikon keranjang.

Tampilan katalog menyediakan akses bagi pengguna untuk memilih produk
yang ingin dibeli.

### 3.3 Pengubahan Kuantitas Produk (TC-06)

Pengujian dilakukan untuk memastikan pengguna dapat mengubah jumlah
produk pada keranjang belanja.

Berdasarkan konfirmasi pengujian, fungsi penambahan dan pengurangan
kuantitas produk sudah dapat digunakan. Dengan demikian, skenario
pengubahan kuantitas dinyatakan **Pass**.

### 3.4 Penghapusan Produk dari Keranjang (TC-07)

Pengujian dilakukan untuk memastikan pengguna dapat menghapus produk
yang tidak lagi ingin dibeli.

Berdasarkan konfirmasi pengujian, fungsi hapus produk sudah dapat
digunakan dan produk dapat dihapus dari keranjang. Dengan demikian,
skenario penghapusan produk dinyatakan **Pass**.

### 3.5 Kendala Navigasi Halaman Checkout (TC-09)

Penguji mendapat pesan **404 — This page could not be found** saat membuka
`localhost:3000/checkout`.

------------------------------------------------------------------------

## 4. Temuan QA dan Rekomendasi Tindak Lanjut

### 4.1 Kendala pada Halaman Checkout

-   **Temuan:** Halaman checkout menampilkan error 404 ketika URL
    `/checkout` diakses.
-   **Rekomendasi:** Periksa struktur routing frontend, pastikan halaman
    checkout tersedia, dan sesuaikan URL navigasi dengan lokasi file
    halaman.

------------------------------------------------------------------------

## 5. Kesimpulan

Berdasarkan pengujian fitur Keranjang Belanja Masga Print Store, halaman
keranjang berhasil ditampilkan dengan baik dalam kondisi kosong.
Informasi akun pengguna, navigasi utama, ilustrasi keranjang kosong, dan
tombol mulai berbelanja terlihat pada antarmuka.

Halaman katalog juga berhasil menampilkan produk beserta informasi harga
dan tombol aksi keranjang. Selain itu, berdasarkan konfirmasi pengujian,
fungsi penambahan dan pengurangan kuantitas serta penghapusan produk
telah berhasil digunakan.

Pengujian menghasilkan **6 Pass dan 1 Fail**. Kegagalan terjadi saat
membuka halaman checkout dan browser menampilkan error 404.

------------------------------------------------------------------------

## 6. Daftar Bukti Pengujian

Tangkapan layar berasal dari dokumen `menguji keranjang belanja.docx`.

### B01 Keranjang Kosong Setelah Login

Halaman menampilkan nama **Nasrun**, pesan keranjang kosong, dan tombol untuk mulai belanja.

![B01 Tampilan keranjang kosong setelah pembeli login](docs/PPL-07-05/B01.png)

### B02 Keranjang Setelah Dikosongkan

Setelah pengosongan, halaman kembali menampilkan pesan keranjang kosong dan kartu informasi layanan.

![B02 Pesan keranjang kosong setelah pengosongan](docs/PPL-07-05/B02.png)

### B03 Katalog Produk

Kartu katalog menampilkan nama, kategori, harga, dan ikon keranjang.

![B03 Daftar produk dengan tombol keranjang](docs/PPL-07-05/B03.png)

### B05 Perubahan Jumlah Produk

Jumlah Sticker Logo Custom bertambah dari 1 menjadi 2 pcs. Total belanja berubah dari Rp15.000 menjadi Rp30.000.

![B05 Keranjang berisi satu produk dengan jumlah 1 pcs](docs/PPL-07-05/B05-awal.png)

![B05 Produk yang sama setelah jumlahnya bertambah menjadi 2 pcs](docs/PPL-07-05/B05.png)

### B06 Konfirmasi Pengosongan Keranjang

Dialog menampilkan pilihan **Batal** dan **Kosongkan Keranjang**.

![B06 Dialog konfirmasi kosongkan keranjang](docs/PPL-07-05/B06.png)
