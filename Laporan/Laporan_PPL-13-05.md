# Laporan QA – Fitur Daftar Pesanan (Tab Status)

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-13-05 |
| **Fitur** | Daftar Pesanan (Tab Status) |
| **Tanggal Pengujian** | 20 November 2026 |
| **Platform** | Masga Print Store |
| **URL Pengujian** | `http://localhost:3000/` |
| **Status Pengujian** | **5 / 5 Pass (100% Lulus Pengujian)** |

---

## 1. Ringkasan Pengujian

Pengujian dilakukan untuk memverifikasi fungsionalitas halaman **Daftar Pesanan (Tab Status)**, meliputi:

1. Tampilan halaman daftar pesanan.
2. Fungsi navigasi tab berdasarkan status pesanan.
3. Kesesuaian data pesanan pada setiap tab.
4. Informasi pesanan yang ditampilkan.
5. Konsistensi tampilan dan perubahan status pesanan.

---

## 2. Tabel Hasil Pengujian

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status |
|:---:|---|---|---|:---:|
| **TC-01** | Tampilan halaman Daftar Pesanan | Halaman tampil dengan benar dan seluruh komponen terlihat. | Halaman Daftar Pesanan berhasil ditampilkan dengan baik dan seluruh komponen terlihat sesuai harapan. | **Pass** |
| **TC-02** | Navigasi tab status pesanan | Pengguna dapat berpindah antar-tab status. | Seluruh tab status dapat dipilih dan navigasi antar-tab berjalan dengan lancar. | **Pass** |
| **TC-03** | Filter data berdasarkan status | Daftar pesanan menampilkan data sesuai status tab yang dipilih. | Data pesanan berhasil ditampilkan sesuai dengan kategori status pada tab yang dipilih. | **Pass** |
| **TC-04** | Informasi pada daftar pesanan | Informasi pesanan ditampilkan secara lengkap dan sesuai. | Informasi pesanan berhasil ditampilkan dengan benar dan dapat dibaca dengan baik. | **Pass** |
| **TC-05** | Konsistensi data antar-tab | Data dan status pesanan ditampilkan secara konsisten. | Data dan informasi status pesanan tampil konsisten ketika pengguna berpindah antar-tab. | **Pass** |

---

## 3. Kesimpulan & Rekomendasi QA

### Kesimpulan

Berdasarkan hasil pengujian terhadap fitur **Daftar Pesanan (Tab Status)**, diperoleh hasil sebagai berikut:

1. Seluruh 5 skenario pengujian berhasil dijalankan.
2. Tampilan halaman Daftar Pesanan berjalan dengan baik.
3. Navigasi antar-tab status berfungsi sesuai harapan.
4. Filter data pesanan berdasarkan status berjalan dengan benar.
5. Informasi pesanan berhasil ditampilkan dengan baik.
6. Konsistensi data antar-tab berjalan sesuai harapan.

**Hasil akhir pengujian: 5 dari 5 skenario berhasil (100% Pass).**

### Rekomendasi QA

1. Mempertahankan fungsionalitas navigasi tab status yang sudah berjalan dengan baik.
2. Menjaga konsistensi data pesanan pada setiap kategori status.
3. Melakukan pengujian ulang apabila terdapat perubahan atau pembaruan pada fitur Daftar Pesanan.

Dengan demikian, fitur **Daftar Pesanan (Tab Status)** dinyatakan **LULUS PENGUJIAN** berdasarkan seluruh skenario yang telah dijalankan.
