# Laporan Singkat Pengujian Login Admin

**Proyek:** Masga Print Store  
**Tugas:** PPL-03-05 — Login Admin  
**Sumber:** laporan login pembeli dan admin.docx

Pengujian mencakup formulir login admin, validasi kredensial, pembatasan akses, logout, dan refresh dashboard. Login berhasil membuka dashboard. Refresh dashboard memunculkan hydration error. Akun pembeli digunakan untuk memeriksa pembatasan akses admin.

**Halaman login:** `http://127.0.0.1:3000/officemsga/login`  
**Dashboard admin:** `http://127.0.0.1:3000/officemsga`

## Hasil Pengujian

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| TC-01 | Tampilan awal login admin | Formulir menampilkan email, password, Ingat saya, dan tombol masuk. | Halaman “Masuk ke Panel Admin” menampilkan seluruh elemen tersebut. | Pass | [B35](#b35-tampilan-awal-login-admin) |
| TC-02 | Login dengan email dan password kosong | Kedua kolom menampilkan validasi wajib diisi. | Muncul pesan “Email admin wajib diisi.” dan “Password admin wajib diisi.” pada dua ukuran tampilan. | Pass | [B11–B12](#b11-dan-b12-validasi-kolom-kosong) |
| TC-03 | Login dengan kredensial salah | Login ditolak dengan pesan kesalahan. | Muncul pesan “Invalid credentials”. | Pass | [B13–B14](#b13-dan-b14-kredensial-salah) |
| TC-04 | Kembali ke beranda | Tombol Kembali ke Beranda membuka beranda Masga Print Store. | Beranda tampil pada ukuran lebar dan sempit. | Pass | [B15–B16](#b15-dan-b16-kembali-ke-beranda) |
| TC-05 | Login admin menggunakan akun pembeli | Akun tanpa hak admin ditolak. | Muncul pesan “Akun ini tidak memiliki akses admin”. | Pass | [B21](#b21-penolakan-akun-tanpa-hak-admin) |
| TC-06 | Login dengan akun admin valid | Admin berhasil masuk dan diarahkan ke dashboard. | Penguji mencatat login berhasil; dashboard menampilkan identitas Admin QA dan tombol Keluar. | Pass | [B24–B25](#b24-dan-b25-dashboard-admin) |
| TC-09 | Refresh dashboard tanpa error | Dashboard dimuat ulang tanpa hydration error. | Muncul overlay “Recoverable Error” tentang ketidaksesuaian HTML server dan klien, serta indikator 1 Issue. | Fail | [B28–B30](#b28-sampai-b30-hydration-error-saat-refresh) |
| TC-10 | Password salah pada admin terdaftar | Login ditolak meskipun email admin terdaftar. | Email `qa.admin@example.test` dengan password salah menghasilkan pesan “Invalid credentials”. | Pass | [B37](#b37-password-salah-pada-admin-terdaftar) |
| TC-11 | Akses langsung ke dashboard setelah logout | Dashboard tidak dapat dibuka kembali tanpa login. | Penguji mencatat akses ke `/officemsga` setelah logout tetap menampilkan halaman login. | Pass | Catatan penguji |
| TC-12 | Dashboard tetap terbuka setelah refresh | Halaman dashboard tetap terbuka saat sesi admin aktif. | Penguji mencatat dashboard tetap terbuka setelah refresh, termasuk ketika Ingat saya tidak dicentang. | Pass | Catatan penguji |
| TC-13 | Akses dashboard tanpa sesi admin | Pengunjung tanpa sesi admin diarahkan ke login admin. | Penguji mencatat akses dari Incognito dan sesi pembeli diarahkan ke halaman login admin. | Pass | Catatan penguji |

**Rekap** — 11 skenario dengan **10 Pass dan 1 Fail**. Tujuh hasil Pass didukung screenshot. Tiga hasil Pass lainnya berasal dari catatan penguji.

## Temuan dan Tindak Lanjut

- Overlay hydration error saat refresh menunjuk ke `Navbar.tsx:123:15`. Telusuri ketidaksesuaian HTML server dan klien, lalu uji ulang refresh dashboard.

## Bukti Pengujian

### B35 Tampilan Awal Login Admin

Formulir login admin menampilkan email, password, Ingat saya, dan tombol Masuk sebagai Admin.

![B35 Tampilan awal halaman login admin](docs/PPL-03-05/B35.png)

### B11 dan B12 Validasi Kolom Kosong

Kolom email dan password yang kosong menampilkan validasi pada dua ukuran tampilan.

![B11 Validasi email dan password admin kosong](docs/PPL-03-05/B11.png)

![B12 Validasi kolom kosong pada tampilan sempit](docs/PPL-03-05/B12.png)

### B13 dan B14 Kredensial Salah

Login dengan kredensial yang ditolak menampilkan pesan “Invalid credentials”.

![B13 Penolakan kredensial admin pada tampilan sempit](docs/PPL-03-05/B13.png)

![B14 Penolakan kredensial admin pada tampilan lainnya](docs/PPL-03-05/B14.png)

### B15 dan B16 Kembali ke Beranda

Beranda ditampilkan setelah penguji memilih Kembali ke Beranda.

![B15 Beranda Masga Print Store pada tampilan lebar](docs/PPL-03-05/B15.png)

![B16 Beranda Masga Print Store pada tampilan sempit](docs/PPL-03-05/B16.png)

### B21 Penolakan Akun Tanpa Hak Admin

Percobaan masuk ke panel admin dengan akun pembeli ditolak.

![B21 Pesan akun tidak memiliki akses admin](docs/PPL-03-05/B21.png)

### B24 dan B25 Dashboard Admin

Dashboard terbuka setelah login, dengan identitas Admin QA dan tombol Keluar.

![B24 Dashboard admin setelah login berhasil](docs/PPL-03-05/B24.png)

![B25 Identitas Admin QA dan tombol Keluar](docs/PPL-03-05/B25.png)

### B28 sampai B30 Hydration Error Saat Refresh

Overlay error menunjukkan ketidaksesuaian HTML server dan klien, lokasi stack, serta indikator 1 Issue.

![B28 Overlay Recoverable Error saat refresh dashboard admin](docs/PPL-03-05/B28.png)

![B29 Lokasi stack pada Navbar saat hydration error](docs/PPL-03-05/B29.png)

![B30 Indikator 1 Issue](docs/PPL-03-05/B30.png)

### B37 Password Salah pada Admin Terdaftar

Login memakai email admin terdaftar dengan password salah menampilkan pesan “Invalid credentials”.

![B37 Penolakan password salah pada admin terdaftar](docs/PPL-03-05/B37.png)


