# Laporan QA - Pengujian Halaman Pembayaran & Instruksi QRIS

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-09-05 |
| **Fitur** | Halaman Pembayaran (Countdown Timer, Ringkasan Pesanan, & Instruksi QRIS) |
| **Tanggal Pengujian** | 15 November 2026 |
| **Platform** | Masga Print Store |
| **Status Pengujian** | **2 Pass, 1 Needs Improvement** |

---

## 1. Ringkasan Pengujian

Pengujian dilakukan untuk memverifikasi fungsionalitas dan tampilan antarmuka pada halaman pembayaran pesanan:
1. Tampilan timer batas waktu hitung mundur (*countdown*).
2. Akurasi data pada kartu ringkasan pesanan (item produk, alamat, kurir, dan total tagihan).
3. Kelengkapan instruksi pembayaran QRIS beserta tautan/kode QR pembayaran.

---

## 2. Tabel Hasil Pengujian

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Bukti |
|:---:|---|---|---|:---:|:---:|
| **TC-01** | Batas Waktu Hitung Mundur (*Countdown Timer*) | Sistem menampilkan batas waktu pembayaran dengan penghitung waktu mundur yang aktif dan presisi. | Banner status *Menunggu Pembayaran* dan timer hitung mundur (23 Jam : 59 Menit : 12 Detik) tampil jelas dan berjalan normal. | **Pass** | B01 |
| **TC-02** | Tampilan & Kalkulasi Ringkasan Pesanan | Ringkasan pesanan memuat nomor order, daftar item varian stiker, alamat pengiriman, kurir, subtotal, ongkir, dan total tagihan secara akurat. | Nomor order `ORD-20261115-H9JP5I`, item pesanan, alamat penerima, kurir J&T Express, Subtotal (Rp 58.000) + Ongkir (Rp 27.100) = Total Tagihan **Rp 85.100** ditampilkan lengkap dan benar. | **Pass** | B02 |
| **TC-03** | Tampilan Instruksi & QR Code Pembayaran | Halaman menyajikan petunjuk pembayaran, daftar e-wallet yang didukung, serta kode QR/tombol pembayaran yang aktif. | Panduan 5 langkah bayar dan badge e-wallet tampil lengkap, namun kode QR/tombol bayar belum muncul (*"Tautan pembayaran tidak tersedia"*). | **Needs Improvement** | B03 |

---

## 3. Bukti Pengujian (Screenshots)

### B01 - Timer Batas Waktu Pembayaran Aktif
![B01](../docs/PPL-09-05/B01.png)
> **Catatan QA:** Timer hitung mundur berfungsi dengan baik untuk mengingatkan pembeli menyelesaikan transaksi.

### B02 - Ringkasan Pesanan Lengkap dan Akurat
![B02](../docs/PPL-09-05/B02.png)
> **Catatan QA:** Informasi produk, varian, rincian pengiriman, dan penjumlahan harga sudah 100% presisi.

### B03 - Instruksi QRIS Lengkap Namun QR Code Belum Tampil
![B03](../docs/PPL-09-05/B03.png)
> **Catatan QA:** Instruksi cara bayar sudah sangat informatif, namun integrasi Snap Token/QR Midtrans perlu diaktifkan agar tombol dan kode QR pembayaran langsung tampil.

---

## 4. Kesimpulan & Rekomendasi

1. **Integrasi Gateway Pembayaran (Prioritas Tinggi)**: Pastikan Server Key Midtrans Sandbox pada `.env` telah tervalidasi agar token QRIS ter-generate secara otomatis dan tidak menampilkan fallback *"Tautan pembayaran tidak tersedia"*.
2. **UI & Akurasi Data (Siap Digunakan)**: Komponen timer hitung mundur dan kalkulasi ringkasan rincian tagihan sudah bekerja dengan sangat baik.
