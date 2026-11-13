# Laporan QA - Pengujian Checkout (Alamat, Catatan, & Ringkasan Belanja)

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-08-05 |
| **Fitur** | Checkout & Pemesanan (Alamat, Catatan Cetak, Ringkasan Belanja) |
| **Tanggal Pengujian** | 14 November 2026 |
| **Platform** | Masga Print Store |
| **Status Pengujian** | **2 Pass, 1 Needs Improvement** |

---

## 1. Ringkasan Pengujian

Pengujian dilakukan untuk memverifikasi tiga komponen utama pada alur checkout:
1. Input alamat pengiriman pembeli.
2. Form catatan instruksi cetak dan saran instruksi cepat.
3. Akurasi kalkulasi komponen harga pada kartu ringkasan belanja.

---

## 2. Tabel Hasil Pengujian

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Bukti |
|:---:|---|---|---|:---:|:---:|
| **TC-01** | Input Alamat Pengiriman | Alamat pengiriman dapat dipilih secara praktis melalui pilihan dropdown yang terhubung dengan alamat tersimpan di profil pengguna. | Field alamat masih berupa input teks bebas manual (`textarea/input`). Pengguna harus mengetik ulang seluruh alamat lengkap. | **Needs Improvement** | B01 |
| **TC-02** | Catatan Pesanan Cetak & Saran Cepat | Pengguna dapat memasukkan instruksi cetak (maks. 500 karakter) dan memanfaatkan saran instruksi cepat. | Karakter counter (500/500) dan input teks berfungsi normal. Saran tombol cepat (*chips*) dapat digunakan dengan baik. | **Pass** | B02 |
| **TC-03** | Ringkasan Belanja & Total Tagihan | Rincian harga produk, ongkos kirim, dan total tagihan terkalkulasi akurat sesuai pesanan. | Total harga (Rp 55.000) + Ongkir (Rp 27.100) menghasilkan Total Tagihan **Rp 82.100** secara akurat. Tombol *Bayar Sekarang* aktif. | **Pass** | B03 |

---

## 3. Bukti Pengujian (Screenshots)

### B01 - Alamat Pengiriman Masih Berupa Input Teks Manual
![B01](../docs/PPL-08-05/B01.png)
> **Catatan QA:** Disarankan diubah menjadi dropdown yang mengambil daftar alamat dari profil pembeli agar lebih efisien dan meminimalkan kesalahan pengetikan.

### B02 - Form Catatan Pesanan Cetak Berjalan Normal
![B02](../docs/PPL-08-05/B02.png)
> **Catatan QA:** Fitur catatan khusus produksi, counter teks, dan saran template cepat berfungsi dengan sangat baik.

### B03 - Ringkasan Belanja & Total Tagihan Akurat
![B03](../docs/PPL-08-05/B03.png)
> **Catatan QA:** Perhitungan matematis antara subtotal pesanan dan ongkos kirim telah sesuai dan presisi.

---

## 4. Kesimpulan & Rekomendasi

1. **Perbaikan UX Alamat (Prioritas Sedang)**: Ubah kolom *Alamat Lengkap* menjadi dropdown pilihan alamat tersimpan dari profil pengguna, dengan opsi tambahan *"Tambah Alamat Baru"* jika diperlukan.
2. **Fitur Siap Digunakan**: Modul catatan instruksi cetak dan engine kalkulasi ringkasan belanja sudah valid dan siap dirilis.
