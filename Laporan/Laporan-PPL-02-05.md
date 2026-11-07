# Laporan Singkat Pengujian Profil dan Alamat Pembeli

**Proyek:** Masga Print Store  
**Tugas:** Task 2 — Profil dan Alamat Pembeli  
**Sumber:** PPL task 2 bukti laporan.docx

Pengujian mencakup unggah foto profil, validasi nama dan nomor telepon, validasi alamat kosong, serta edit dan penghapusan alamat. Unggah foto belum berhasil. Validasi formulir terlihat pada bukti gambar, sedangkan edit, batal hapus, dan hapus alamat dinyatakan berhasil dalam catatan penguji.

## Hasil Pengujian

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Unggah foto profil | Foto berhasil diunggah dan ditampilkan pada profil. | Foto belum berhasil diunggah; muncul pesan “Konfigurasi Cloudinary belum lengkap.” | Fail | [B01](#b01-unggah-foto-profil) |
| TC-02 | Nomor telepon profil tidak valid | Formulir menampilkan pesan validasi. | Nomor `0812498` menampilkan pesan agar pengguna memasukkan nomor Indonesia yang valid. | Pass | [B02](#b02-validasi-nomor-telepon) |
| TC-03 | Nama profil mengandung angka | Formulir menampilkan pesan bahwa angka tidak diperbolehkan. | Nama `Nasrinss2314` menampilkan pesan “Gunakan huruf, spasi, apostrof, atau tanda hubung saja.” | Pass | [B03](#b03-validasi-nama-profil) |
| TC-04 | Kolom wajib pada alamat dikosongkan | Formulir menampilkan validasi pada kolom wajib. | Pesan validasi terlihat pada label, nama penerima, nomor telepon, provinsi, kota/kabupaten, kecamatan, kode pos, dan alamat lengkap. | Pass | [B04](#b04-validasi-alamat-kosong) |
| TC-05 | Edit alamat | Perubahan alamat berhasil disimpan. | Penguji mencatat edit alamat berhasil. | Pass berdasarkan catatan | Catatan penguji |
| TC-06 | Batal menghapus alamat | Penghapusan dibatalkan dan alamat tetap tersedia. | Penguji mencatat batal hapus berhasil. | Pass berdasarkan catatan | Catatan penguji; [B05](#b05-konfirmasi-hapus-alamat) menunjukkan pilihan Batal |
| TC-07 | Hapus alamat | Alamat yang dipilih berhasil dihapus. | Penguji mencatat hapus alamat berhasil. | Pass berdasarkan catatan | Catatan penguji; [B05](#b05-konfirmasi-hapus-alamat) menunjukkan pilihan Hapus |

**Rekap:** 7 skenario, terdiri dari 6 Pass dan 1 Fail. Tiga hasil Pass didukung tampilan validasi, sedangkan tiga lainnya berdasarkan catatan penguji.

**Batas bukti:** Screenshot validasi menunjukkan pesan pada antarmuka. B05 hanya menunjukkan konfirmasi penghapusan, belum merekam hasil setelah memilih Batal atau Hapus.

## Temuan dan Tindak Lanjut

- **Unggah foto profil gagal:** periksa dan lengkapi konfigurasi Cloudinary sesuai pesan yang muncul, lalu uji ulang unggah foto profil.
- **Lengkapi bukti alamat:** tambahkan screenshot sebelum dan sesudah edit, batal hapus, serta hapus alamat untuk mendukung catatan keberhasilan.

## Bukti Pengujian

### B01 Unggah Foto Profil

Halaman profil menampilkan pesan “Konfigurasi Cloudinary belum lengkap.”

![B01 Halaman profil dengan pesan konfigurasi Cloudinary belum lengkap](docs/PPL-02-05/B01.png)

### B02 Validasi Nomor Telepon

Nomor telepon yang tidak valid menampilkan pesan validasi.

![B02 Validasi nomor telepon profil yang tidak valid](docs/PPL-02-05/B02.png)

### B03 Validasi Nama Profil

Nama yang mengandung angka menampilkan pesan validasi.

![B03 Validasi nama profil yang mengandung angka](docs/PPL-02-05/B03.png)

### B04 Validasi Alamat Kosong

Formulir tambah alamat menampilkan validasi pada kolom wajib yang kosong.

![B04 Validasi kolom wajib pada formulir tambah alamat](docs/PPL-02-05/B04.png)

### B05 Konfirmasi Hapus Alamat

Konfirmasi penghapusan menyediakan pilihan Batal dan Hapus.

![B05 Konfirmasi penghapusan alamat dengan pilihan Batal dan Hapus](docs/PPL-02-05/B05.png)
