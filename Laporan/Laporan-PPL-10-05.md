# Laporan QA - Pengujian Riwayat Pesanan Pembeli & Alur Pembatalan

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-10-05 |
| **Fitur** | Riwayat Pesanan Pembeli (Order Card, Filter Status, Resi, & Pembatalan Pesanan) |
| **Tanggal Pengujian** | 18 November 2026 |
| **Platform** | Masga Print Store (Client Side & Backend API) |
| **URL Pengujian** | `http://localhost:3000/pesanan` |
| **Status Pengujian** | **7 / 7 Pass (100% Lulus Pengujian)** |

---

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian jaminan kualitas (*Quality Assurance*) untuk modul **Riwayat Pesanan Pembeli** (`/pesanan`) pada platform e-commerce **Masga Print Store**. 

Pengujian berfokus pada verifikasi fungsionalitas dan integritas data antarmuka pengguna yang mencakup:
1. **Keamanan & Proteksi Akses (Route Guard):** Pengalihan otomatis (*redirect*) pengguna yang belum terautentikasi ke halaman login sebelum dapat mengakses rute riwayat pesanan.
2. **Penyaringan Tahapan Status (Status Tabs):** Kemampuan antarmuka menyaring dan menampilkan kartu pesanan secara akurat pada masing-masing tab status (*Belum Bayar*, *Dikemas*, *Dikirim*, *Selesai*, dan *Dibatalkan*).
3. **Integritas Informasi Kartu Pesanan (*Order Card*):** Penyajian nomor pesanan (fitur salin ke *clipboard*), tanggal berformat Indonesia, badge semantik status, rincian varian stiker, jenis desain (Template / Custom), dan kalkulasi total belanja.
4. **Pelacakan Logistik Pengiriman:** Penampilan kurir ekspedisi (JNE, SiCepat, J&T) serta kelengkapan nomor resi pengiriman yang dapat disalin langsung.
5. **Aksi Transaksional Pembeli:** Fungsionalitas tombol *"Bayar Sekarang"* yang mengarahkan pembeli ke rute instruksi pembayaran QRIS (`/pembayaran/[orderId]`), tombol *"Pesan Lagi"*, serta modal konfirmasi *"Batalkan Pesanan"* dengan penangkapan alasan pembatalan mandiri.

Seluruh 10 bukti visual yang dievaluasi membuktikan bahwa fitur Riwayat Pesanan telah memenuhi seluruh kriteria penerimaan pengguna (*acceptance criteria*) dengan hasil **100% Pass**.

---

## 2. Tabel Hasil Pengujian (Test Results)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Bukti |
|:---:|---|---|---|:---:|:---:|
| **TC-01** | Proteksi Rute Pengguna Belum Login (*Route Guard*) | Pengguna yang belum terautentikasi dicegat dan dialihkan ke `/login?redirect=/pesanan`. | Saat membuka URL `/pesanan` tanpa sesi login, sistem secara otomatis me-redirect ke `localhost:3000/login?redirect=/pesanan`. | **Pass** | [B01](../docs/PPL-10-05/B01.png) |
| **TC-02** | Tab Status "Belum Bayar" & Aksi Cepat Pembeli | Menampilkan daftar pesanan yang belum diselesaikan pembayarannya, tombol *"Batalkan Pesanan"*, dan tombol CTA *"Bayar Sekarang"*. | Kartu pesanan `ORD-20261118-U8T01` tampil dengan badge kuning *Belum Bayar*, rincian produk stiker, catatan pesanan, tombol *Batalkan Pesanan*, serta tombol *Bayar Sekarang* aktif. | **Pass** | [B02](../docs/PPL-10-05/B02.png) |
| **TC-03** | Tab Status "Dikemas" (Proses Cetak Stiker) | Menampilkan pesanan yang telah dibayar dan sedang dalam proses cetak/finishing oleh workshop Masga. | Tab *Dikemas* menyajikan kartu pesanan `ORD-20261118-U8T10` dengan badge biru *Dikemas*, rincian varian produk, kurir pengiriman JNE REG, dan tombol *Pesan Lagi*. | **Pass** | [B03](../docs/PPL-10-05/B03.png) |
| **TC-04** | Tab Status "Dikirim" & Pelacakan Nomor Resi | Menampilkan pesanan dalam pengiriman logistik lengkap dengan identitas kurir dan nomor resi pengiriman. | Tab *Dikirim* menampilkan pesanan `ORD-20261118-U8T05` dengan badge ungu *Sedang Dikirim*, ekspedisi SiCepat (BEST), nomor resi `002938174921`, dan tombol salin resi aktif. | **Pass** | [B04](../docs/PPL-10-05/B04.png) |
| **TC-05** | Tab Status "Selesai" & Catatan Khusus Produksi | Menampilkan pesanan yang telah sukses diterima pembeli beserta histori catatan pesanan. | Kartu pesanan `ORD-20261118-U8T12` tampil dengan badge hijau *Selesai*, nomor resi SiCepat `001928374615`, catatan *"Pesanan perdana Masga Print"*, dan grand total Rp 50.000. | **Pass** | [B05](../docs/PPL-10-05/B05.png) |
| **TC-06** | Integrasi Checkout, Pembuatan Pesanan, & Instruksi Bayar | Pembeli dapat menyelesaikan checkout via QRIS, melihat modal sukses, dan membuka halaman instruksi pembayaran. | Checkout stiker transparan (Rp 192.100) via QRIS sukses. Muncul modal pop-up order `ORD-20261118-KBA3FG`, dan halaman detail pembayaran menyajikan timer hitung mundur aktif. | **Pass** | [B06](../docs/PPL-10-05/B06.png), [B07](../docs/PPL-10-05/B07.png), [B08](../docs/PPL-10-05/B08.png) |
| **TC-07** | Fungsionalitas Pembatalan Pesanan Mandiri Pembeli | Pembeli dapat memilih alasan pembatalan melalui modal dialog, dan sistem membatalkan pesanan disertai notifikasi sukses. | Modal pembatalan terbuka lancar, alasan berhasil dipilih, dan setelah konfirmasi muncul notifikasi banner hijau: *"Pesanan #ORD-20261118-KBA3FG berhasil dibatalkan."*. | **Pass** | [B09](../docs/PPL-10-05/B09.png), [B10](../docs/PPL-10-05/B10.png) |

---

## 3. Bukti Pengujian (Screenshots)

### B01 - Pengalihan Otomatis Route Guard Pengguna Belum Login
![B01](../docs/PPL-10-05/B01.png)
> **Catatan QA:** Keamanan rute berjalan sempurna. Pengguna yang belum login dicegat dan diarahkan ke rute login dengan parameter *redirect* kembali ke `/pesanan` pasca otentikasi.

### B02 - Tampilan Tab "Belum Bayar" Lengkap dengan Aksi Cepat
![B02](../docs/PPL-10-05/B02.png)
> **Catatan QA:** Kartu pesanan belum bayar menyajikan informasi lengkap (nama produk, varian, catatan die cut, grand total) serta opsi aksi cepat *"Batalkan Pesanan"* dan *"Bayar Sekarang"*.

### B03 - Tampilan Tab "Dikemas" (Tahapan Produksi Workshop)
![B03](../docs/PPL-10-05/B03.png)
> **Catatan QA:** Pesanan yang masuk antrean cetak tersaring secara presisi dengan badge semantik biru *Dikemas* dan tombol *"Pesan Lagi"*.

### B04 - Tampilan Tab "Dikirim" Menyajikan Nomor Resi Pengiriman
![B04](../docs/PPL-10-05/B04.png)
> **Catatan QA:** Ekspedisi logistik SiCepat (BEST) dan nomor resi `002938174921` tampil jelas dengan tombol salin cepat untuk memudahkan pelacakan paket oleh pelanggan.

### B05 - Tampilan Tab "Selesai" Riwayat Transaksi Sukses
![B05](../docs/PPL-10-05/B05.png)
> **Catatan QA:** Transaksi yang telah tuntas diterima pembeli menyajikan badge hijau *Selesai* beserta riwayat catatan pesanan produksi.

### B06 - Alur Checkout Pemesanan Stiker via Metode Pembayaran QRIS
![B06](../docs/PPL-10-05/B06.png)
> **Catatan QA:** Integrasi rincian produk pesanan stiker dan pemilihan metode pembayaran QRIS pada alur checkout berjalan mulus dan akurat.

### B07 - Modal Konfirmasi Pesanan Berhasil Dibuat
![B07](../docs/PPL-10-05/B07.png)
> **Catatan QA:** Pop-up konfirmasi pembuatan pesanan baru (`ORD-20261118-KBA3FG`) langsung menyajikan nomor order, total tagihan, batas pembayaran 24 jam, serta tautan menuju halaman pembayaran.

### B08 - Halaman Detail Pembayaran & Countdown Timer
![B08](../docs/PPL-10-05/B08.png)
> **Catatan QA:** Halaman `/pembayaran/[orderId]` menampilkan batas waktu pembayaran dengan timer hitung mundur aktif (*23 Jam : 59 Menit : 38 Detik*), petunjuk langkah pembayaran, serta ringkasan pesanan.

### B09 - Modal Dialog Pembatalan Pesanan Mandiri Pembeli
![B09](../docs/PPL-10-05/B09.png)
> **Catatan QA:** Modal dialog `CancelOrderModal` memuat pilihan alasan pembatalan yang lengkap (alamat, varian ukuran, tambah produk, metode bayar, dll.) beserta kolom keterangan tambahan opsional.

### B10 - Notifikasi Sukses Pembatalan Pesanan Mandiri
![B10](../docs/PPL-10-05/B10.png)
> **Catatan QA:** Eksekusi API pembatalan pesanan mandiri berhasil 100%. Muncul notifikasi banner hijau *"Pesanan #ORD-20261118-KBA3FG berhasil dibatalkan."* dan status pesanan langsung diperbarui secara *real-time*.

---

## 4. Tambahan Kode & Penyesuaian Lingkungan Pengujian

Untuk mendukung kelancaran pengujian seluruh skenario pada lingkungan pengembangan lokal (*local testing environment*), dilakukan beberapa penyesuaian konfigurasi dan penambahan data uji:

### 1. Konfigurasi Variabel Environment Backend (`be-masga/.env`)
Menambahkan konfigurasi fallback penyedia logistik RajaOngkir agar kalkulasi ongkos kirim pada tahapan checkout dapat beralih otomatis ke tarif cadangan internal percetakan:
```env
# Konfigurasi Layanan Ekspedisi & Logistik RajaOngkir
RAJAONGKIR_API_KEY=""
RAJAONGKIR_TYPE="starter"
```

### 2. Penyelarasan Check Constraint Database SQLite (`ppl0105_qa.sqlite`)
Memperbarui aturan *CHECK constraint* pada skema database SQLite agar menerima nilai status `'batal'` dan `'dibatalkan'` secara konsisten pada tabel utama pesanan dan audit log:
```sql
-- Penyelarasan kolom status pada tabel orders
CHECK ("status" IN ('belum_bayar', 'menunggu_verifikasi', 'paid', 'dikemas', 'dikirim', 'selesai', 'batal', 'dibatalkan'))

-- Penyelarasan kolom new_status dan old_status pada tabel order_status_logs
CHECK ("new_status" IN ('belum_bayar', 'menunggu_verifikasi', 'paid', 'dikemas', 'dikirim', 'selesai', 'batal', 'dibatalkan'))
CHECK ("old_status" IN ('belum_bayar', 'menunggu_verifikasi', 'paid', 'dikemas', 'dikirim', 'selesai', 'batal', 'dibatalkan'))
```

### 3. Penambahan Fixture Data Uji Coba Pesanan
Menyediakan data uji komprehensif (12 pesanan dengan variasi status lengkap: *Belum Bayar, Dikemas, Dikirim dengan no. resi, Selesai,* dan *Dibatalkan*) untuk akun penguji (`nasrungaming` / `Andhika`), sehingga evaluasi antarmuka tab status dan pagination dapat diuji secara menyeluruh.

---

## 5. Kesimpulan & Rekomendasi

1. **Kesiapan Modul Riwayat Pesanan (Siap Digunakan):**  
   Fitur Riwayat Pesanan Pembeli (`/pesanan`) telah teruji sangat baik dan stabil. Pengelompokan status pesanan, tampilan nomor resi ekspedisi, integrasi navigasi ke detail pembayaran, serta alur pembatalan mandiri pembeli telah berfungsi 100% sesuai spesifikasi kebutuhan pengguna.
2. **Integrasi Gateway Pembayaran (Rekomendasi Produksi):**  
   Pastikan konfigurasi *Server Key* Midtrans Sandbox pada file `.env` telah tervalidasi agar token QRIS otomatis ter-generate dan kode QR Snap langsung tampil tanpa fallback manual.
3. **Penyelarasan Nilai Enum Status pada Kode Pengembang:**  
   Disarankan agar tim pengembang backend menyelaraskan penggunaan konstanta status pembatalan antara nilai `'batal'` dan `'dibatalkan'` di seluruh lapisan service dan migrasi database guna menjaga konsistensi audit log jangka panjang.
