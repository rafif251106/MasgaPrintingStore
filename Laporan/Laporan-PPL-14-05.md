# Laporan QA Pengujian Fitur Toko Libur

| Informasi | Detail |
|---|---|
| **ID tugas** | PPL-14-05 · Issue #127 |
| **User story** | PPL-14A · Penjual dapat meliburkan toko agar pembeli mendapat pemberitahuan dan pesanan baru ditolak. |
| **Tanggal pengujian** | 22 November 2026 |
| **Lingkungan** | Masga Printing Store · Next.js, Laravel, dan SQLite lokal |
| **Halaman uji** | `http://localhost:3000` · Penjual `/officemsga/pengaturan-toko` · Pembeli `/`, `/#katalog`, `/checkout`, dan `/pesanan` |
| **Hasil pengujian** | **8 Pass, 1 Fail** dari 9 pemeriksaan manual |

## 1. Ringkasan Pengujian

Penjual berhasil menyimpan mode libur. Saat mode aktif, pembeli melihat pemberitahuan di checkout dan mendapat pesan penolakan ketika menekan **Bayar Sekarang**. Pesan bawaan muncul saat kolom pesan kosong, dan pesan yang diubah oleh penjual tampil pada banner dan pesan penolakan.

Pemeriksaan tampilan pemberitahuan di beranda dan bagian **Katalog Produk** gagal. Kedua bagian itu masih menampilkan konten belanja seperti biasa ketika toko libur. [Spesifikasi fitur](../docs/STORE_HOLIDAY_SPEC.md)

## 2. Hasil Pengujian

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
|---|---|---|---|---|---|
| TC-01 | Cek pesanan saat toko buka | Status penjual menampilkan **Toko Buka** dan pembeli dapat membuat pesanan yang tercatat di riwayat. | Panel penjual menampilkan **Toko Buka**. Pesanan `ORD-20261122-GTZBBW` senilai Rp55.100 muncul di riwayat pembeli dengan status **Belum dibayar**. | **Pass** | [B01](../docs/PPL-14-05/B01.png), [B02](../docs/PPL-14-05/B02.png) |
| TC-02 | Aktifkan libur manual | Penjual dapat menyimpan status **Toko Libur** dengan kolom tanggal kosong. | Panel menampilkan **Pengaturan toko berhasil disimpan** dan status **Toko Libur**. | **Pass** | [B03](../docs/PPL-14-05/B03.png) |
| TC-03a | Periksa pemberitahuan di checkout | Pembeli melihat pemberitahuan libur di halaman checkout. | Banner **Pemberitahuan Hari Libur Toko** tampil pada bagian **Opsi & Ongkos Kirim**. | **Pass** | [B04](../docs/PPL-14-05/B04.png) |
| TC-03b | Periksa pemberitahuan di beranda dan katalog | Beranda dan bagian **Katalog Produk** menampilkan pemberitahuan ketika toko libur. | Pembeli membuka beranda hingga bagian katalog saat mode libur aktif. Pemberitahuan libur tidak tampil di kedua bagian. | **Fail** | [B05](../docs/PPL-14-05/B05.png) |
| TC-04 | Tekan **Bayar Sekarang** saat toko libur | Checkout ditolak dan pembeli melihat alasannya. | Checkout menampilkan **Gagal Memproses Pesanan** dengan alasan workshop sedang libur dan tidak dapat menerima pesanan baru. | **Pass** | [B06](../docs/PPL-14-05/B06.png) |
| TC-05a | Gunakan pesan libur bawaan | Saat penjual mengosongkan pesan, pembeli melihat pemberitahuan dan alasan penolakan bawaan. | Kolom pesan kosong di panel penjual. Checkout menampilkan teks libur bawaan di banner dan pesan penolakan. | **Pass** | [B03](../docs/PPL-14-05/B03.png), [B04](../docs/PPL-14-05/B04.png), [B06](../docs/PPL-14-05/B06.png) |
| TC-05b | Ubah pesan libur | Banner dan pesan penolakan checkout menampilkan teks yang diatur penjual. | Teks `libur bang sampe senin` tampil di kedua tempat. | **Pass** | [B07](../docs/PPL-14-05/B07.png), [B08](../docs/PPL-14-05/B08.png) |
| TC-07 | Checkout setelah jadwal libur berakhir | Toko otomatis buka kembali setelah waktu selesai dan pembeli dapat membuat pesanan. | Jadwal diatur untuk 22 November 2026 pukul 12.45–12.47. Setelah jadwal berakhir, panel menampilkan **Toko Buka** dan checkout menghasilkan pesanan `ORD-20261122-IE5RXX` senilai Rp80.100. | **Pass** | [B09](../docs/PPL-14-05/B09.png), [B10](../docs/PPL-14-05/B10.png), [B11](../docs/PPL-14-05/B11.png) |
| TC-09 | Buka pengaturan toko dari akun pembeli | Saat pembeli membuka `/officemsga/pengaturan-toko`, aplikasi mengarahkan pembeli ke halaman login penjual. | Percobaan membuka halaman tersebut dari akun pembeli berakhir di **Masuk ke Panel Admin**. | **Pass** | [B12](../docs/PPL-14-05/B12.png) |

## 3. Bukti Pengujian

### B01 Status toko buka di panel penjual

![Status Toko Buka pada halaman Pengaturan Toko Libur](../docs/PPL-14-05/B01.png)

### B02 Pesanan pembeli saat toko buka

![Riwayat pembeli menampilkan pesanan ORD-20261122-GTZBBW dengan status Belum dibayar](../docs/PPL-14-05/B02.png)

### B03 Mode libur manual tersimpan

![Konfirmasi pengaturan tersimpan dan status Toko Libur dengan kolom pesan serta tanggal kosong](../docs/PPL-14-05/B03.png)

### B04 Pemberitahuan libur bawaan di checkout

![Banner Pemberitahuan Hari Libur Toko dengan pesan bawaan](../docs/PPL-14-05/B04.png)

### B05 Beranda dan katalog saat mode libur aktif

![Beranda dan awal bagian Katalog Produk pada akun pembeli tanpa pemberitahuan toko libur](../docs/PPL-14-05/B05.png)

### B06 Checkout ditolak saat toko libur

![Pesan Gagal Memproses Pesanan dengan alasan workshop sedang libur](../docs/PPL-14-05/B06.png)

### B07 Pesan kustom pada penolakan checkout

![Pesan penolakan checkout menampilkan libur bang sampe senin](../docs/PPL-14-05/B07.png)

### B08 Pesan kustom pada banner libur

![Banner libur menampilkan libur bang sampe senin](../docs/PPL-14-05/B08.png)

### B09 Jadwal libur di panel penjual

![Tanggal mulai dan selesai libur pada 22 November 2026 pukul 12.45 dan 12.47](../docs/PPL-14-05/B09.png)

### B10 Status toko setelah jadwal selesai

![Label Toko Buka di Pengaturan Toko Libur setelah jadwal berakhir](../docs/PPL-14-05/B10.png)

### B11 Pesanan berhasil dibuat setelah jadwal berakhir

![Konfirmasi Pesanan Berhasil Dibuat dengan nomor ORD-20261122-IE5RXX](../docs/PPL-14-05/B11.png)

### B12 Pengalihan pembeli ke login penjual

![Halaman Masuk ke Panel Admin setelah pembeli membuka pengaturan toko](../docs/PPL-14-05/B12.png)

## 4. Kesimpulan

Proteksi checkout bekerja selama toko libur, dan pembeli dapat kembali memesan setelah jadwal selesai. Temuan yang perlu diperbaiki adalah penempatan pemberitahuan di beranda dan katalog agar pembeli mengetahui status toko sebelum masuk ke checkout.
