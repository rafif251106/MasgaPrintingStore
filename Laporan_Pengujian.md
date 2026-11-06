# Laporan Dokumentasi QA Login Admin Masga Print Store

## Identitas dan tujuan

| Informasi | Keterangan |
| --- | --- |
| Penguji | M. Andhika Erdy Rabbani |
| Proyek | Masga Print Store |
| Tugas | PPL-03 Login Admin |
| Tanggal pengujian tercatat | 6 November 2026 |
| Jam pelaksanaan per kasus | [Perlu diisi penguji] |
| Versi frontend | 0.1.0 |
| Branch | `main` |
| Commit | `703e35a0a01372d4625a830afe9642fae292dde4` |
| Tautan task dan sprint | [Perlu diisi penguji] |

Dokumen ini mencatat pengujian formulir login admin, validasi kredensial, pengalihan ke dashboard, pembatasan peran, logout, serta perilaku refresh dan sesi. Login admin sampai dashboard memiliki bukti keberhasilan. Hydration error saat refresh dicatat sebagai kegagalan terpisah yang belum diverifikasi perbaikannya.

Pengujian registrasi pembeli dan Google Login berada di luar cakupan dokumen ini. Akun pembeli hanya disebut ketika digunakan untuk memeriksa pembatasan akses admin. Kelulusan semua endpoint, pencabutan token, masa berlaku sesi, dan kebenaran angka dashboard belum dibuktikan secara menyeluruh.

## Lingkungan pengujian tercatat

| Komponen | Keterangan |
| --- | --- |
| Login admin | `http://127.0.0.1:3000/officemsga/login` |
| Dashboard admin | `http://127.0.0.1:3000/officemsga` |
| Beranda | `http://127.0.0.1:3000/` |
| Backend lokal | `http://127.0.0.1:8000` |
| Browser | Google Chrome 157.0.8103.38 |
| Sistem operasi | Windows 11 Pro 64-bit, build 26200 |
| Frontend | Next.js 16.4.5, React 19.3.0, Turbopack mode development |
| Node dan npm | Node.js 24.14.0; npm 11.11.0 |
| Backend | Laravel 13.40.0; PHP 8.4.27; Composer 2.11.1 |
| Database QA | SQLite lokal `be-masga/database/ppl0105_qa.sqlite`, terpisah dari MySQL tim menurut laporan sumber |
| Perangkat | Acer Aspire A315-58; Intel Core i7-1165G7; RAM 20 GB |
| Viewport tercatat | 460 × 617 piksel; ukuran setiap bukti tampilan lebar tidak dicatat |
| Akun admin QA | Admin QA, `qa.admin@example.test`; nilai password tidak dicantumkan |

Tampilan sempit merupakan bukti pemeriksaan responsif; penggunaan ponsel fisik tidak tercatat. Nilai password dan token tidak dimuat dalam dokumentasi ini.

## Dasar pencatatan dan status

- **Hasil manual** berasal dari screenshot dan catatan pelaksanaan penguji. Bxx menandai screenshot, sedangkan CM-xx menandai catatan manual tanpa screenshot tambahan.
- **Temuan konfigurasi** ditulis terpisah dari hasil manual. Konfigurasi tidak diperlakukan sebagai bukti bahwa pengujian durasi sesi telah dijalankan.
- **Dugaan teknis** memerlukan konfirmasi pengembang. Lokasi kode pada overlay error tidak dianggap sebagai akar penyebab yang pasti.

**Rekap pada laporan sumber:** 15 kasus admin, terdiri dari 14 Pass dan 1 Fail. Rekap tersebut masih perlu dikonfirmasi karena TC-07, TC-08, TC-11, dan TC-13 memiliki penilaian parsial atau ketidaksesuaian pencatatan. Status sumber dipertahankan agar perubahan dokumentasi tidak mengarang keputusan penguji; catatan verifikasi berikut menunjukkan batasnya.

| Status | Arti |
| --- | --- |
| Pass | Kriteria yang dinilai didukung bukti atau catatan yang tersedia; tidak berarti seluruh fitur sudah lulus |
| Fail | Ada penyimpangan dari hasil yang diharapkan dan didukung bukti |
| Blocked | Pelaksanaan terhambat prasyarat yang belum tersedia |
| Belum diuji | Skenario atau penilaian lengkap belum dilaksanakan |

## Ringkasan test case

| ID | Skenario | Status sumber | Bukti | Catatan verifikasi |
| --- | --- | --- | --- | --- |
| PPL-03-TC-01 | Tampilan awal login admin | Pass | B35 | Tampilan formulir saja. |
| PPL-03-TC-02 | Login admin dengan kolom kosong | Pass | B11, B12 | Validasi antarmuka pada dua tampilan. |
| PPL-03-TC-03 | Penolakan kredensial admin | Pass | B13, B14 | Jenis kesalahan belum diisolasi. |
| PPL-03-TC-04 | Kembali ke beranda dari login admin | Pass | B15, B16 | Navigasi beranda. |
| PPL-03-TC-05 | Akun pembeli ditolak pada login admin | Pass | B21 | Penolakan antarmuka; seluruh endpoint belum diverifikasi. |
| PPL-03-TC-06 | Login admin dan dashboard berhasil | Pass | B23, B24, B25 | Login sampai dashboard; terpisah dari TC-09. |
| PPL-03-TC-07 | Kolom masih terisi setelah logout | Pass | B26 | Perlu konfirmasi penguji: waktu bukti dan autofill. |
| PPL-03-TC-08 | Keadaan Ingat saya dan formulir setelah refresh | Pass | B27 | Perlu konfirmasi penguji: kebutuhan Ingat saya. |
| PPL-03-TC-09 | Hydration error saat refresh dashboard | Fail | B28, B29, B30 | BUG-01 terbuka; uji perbaikan belum tersedia. |
| PPL-03-TC-10 | Password salah pada admin terdaftar | Pass | B37 | Password salah didukung B37. |
| PPL-03-TC-11 | Akun admin tidak terdaftar | Pass | Belum tersedia untuk skenario ini. | Perlu konfirmasi penguji: jenis sumber masih rencana. |
| PPL-03-TC-12 | Logout admin dan penghentian akses | Pass | CM-01 | Pass berdasarkan catatan pengalihan setelah logout. |
| PPL-03-TC-13 | Pemulihan sesi admin dan Ingat saya | Pass | CM-02, CM-03 | Perlu konfirmasi penguji: pemulihan sesi lengkap. |
| PPL-03-TC-14 | Akses langsung ke dashboard tanpa sesi admin | Pass | CM-04, CM-05 | Pass untuk pengalihan menurut catatan manual. |
| PPL-03-TC-15 | Dashboard tetap terbuka setelah refresh | Pass | CM-02, CM-03 | Dashboard tetap terbuka; bukan bukti hydration error hilang. |

## Rincian pengujian

### PPL-03-TC-01 Tampilan awal login admin

- **Tujuan:** Memeriksa halaman khusus login admin.
- **Prasyarat/data uji tercatat:** Halaman login admin dibuka; keadaan sesi awal tidak dicatat secara terpisah.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Buka halaman khusus login admin dan rekam elemen formulir yang terlihat.

- **Hasil yang diharapkan:** Kolom Email Admin, Password, checkbox Ingat saya, serta tombol masuk admin tersedia.
- **Hasil aktual tercatat:** Halaman “Masuk ke Panel Admin” memuat elemen tersebut, tautan Isi Default Admin, serta tombol kembali ke beranda.
- **Status sumber:** Pass
- **Referensi bukti:** B35
- **Batas penilaian:** Keberadaan tombol tidak membuktikan seluruh fungsinya telah diuji.

### PPL-03-TC-02 Login admin dengan kolom kosong

- **Tujuan:** Memeriksa validasi kolom wajib admin pada dua tampilan.
- **Prasyarat/data uji tercatat:** Email admin dan password kosong. Pengujian menggunakan laptop Acer Aspire A315-58; bukti sempit dan lebar tersedia. Viewport yang dicatat adalah 460 x 617 piksel.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Mengklik tombol masuk tanpa input, sesuai catatan sumber untuk tampilan desktop dan HP.

- **Hasil yang diharapkan:** Kedua kolom wajib menampilkan validasi.
- **Hasil aktual tercatat:** Pesan “Email admin wajib diisi.” dan “Password admin wajib diisi.” terlihat pada dua tangkapan.
- **Status sumber:** Pass
- **Referensi bukti:** B11, B12
- **Batas penilaian:** Bukti tampilan sempit dicatat sebagai pengujian responsif; pengujian pada ponsel fisik tidak tercatat.

### PPL-03-TC-03 Penolakan kredensial admin

- **Tujuan:** Memeriksa respons untuk kombinasi kredensial admin yang ditolak.
- **Prasyarat/data uji tercatat:** Email yang terlihat adalah admin@masgaprinting.tes. Nilai password disensor; keberadaan akun pada percobaan ini tidak diverifikasi terpisah.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Catatan sumber menyebut percobaan login admin dengan input salah.

- **Hasil yang diharapkan:** Kredensial tidak diterima dan pesan gagal login ditampilkan.
- **Hasil aktual tercatat:** Pesan “Invalid credentials” terlihat pada dua tangkapan.
- **Status sumber:** Pass
- **Referensi bukti:** B13, B14
- **Batas penilaian:** B13/B14 belum mengisolasi jenis kesalahan. Password salah pada admin terdaftar kini didokumentasikan terpisah pada TC-10.

### PPL-03-TC-04 Kembali ke beranda dari login admin

- **Tujuan:** Memeriksa navigasi kembali ke beranda.
- **Prasyarat/data uji tercatat:** Halaman login admin http://127.0.0.1:3000/officemsga/login.
- **URL:** http://127.0.0.1:3000/officemsga/login; tujuan beranda http://127.0.0.1:3000/
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Mengklik Kembali ke Beranda, sesuai catatan sumber.

- **Hasil yang diharapkan:** Beranda Masga Print Store ditampilkan.
- **Hasil aktual tercatat:** Beranda dengan katalog/hero terlihat pada tampilan lebar dan sempit.
- **Status sumber:** Pass
- **Referensi bukti:** B15, B16
- **Batas penilaian:** Perangkat dan viewport yang diketahui dicantumkan pada Tabel 2. Dimensi masing-masing tangkapan tidak dicatat terpisah.

### PPL-03-TC-05 Akun pembeli ditolak pada login admin

- **Tujuan:** Memeriksa pembatasan peran pada formulir login admin.
- **Prasyarat/data uji tercatat:** Akun pembeli uji yang tercatat pada sumber; nilai password tidak dicantumkan.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Mencoba login admin memakai akun pembeli, sesuai catatan sumber.

- **Hasil yang diharapkan:** Akun pembeli ditolak untuk masuk sebagai admin.
- **Hasil aktual tercatat:** Pesan “Akun ini tidak memiliki akses admin” terlihat.
- **Status sumber:** Pass
- **Referensi bukti:** B21
- **Batas penilaian:** Pass terbatas pada penolakan di antarmuka. Status HTTP 403 dan perlindungan seluruh endpoint belum dibuktikan.

### PPL-03-TC-06 Login admin dan dashboard berhasil

- **Tujuan:** Memeriksa keberhasilan login admin sampai tampilan dashboard.
- **Prasyarat/data uji tercatat:** Akun Admin QA, email qa.admin@example.test. Checkbox Ingat saya pada bukti login tidak dicentang.
- **URL:** http://127.0.0.1:3000/officemsga/login; dashboard http://127.0.0.1:3000/officemsga
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Penguji mencatat login admin berhasil.
2. Penguji mencatat pengalihan ke halaman admin dan merekam dashboard.

- **Hasil yang diharapkan:** Admin yang valid memperoleh notifikasi berhasil dan masuk ke dashboard admin.
- **Hasil aktual tercatat:** B23 menunjukkan notifikasi login berhasil; B24 menampilkan dashboard; B25 menunjukkan identitas Admin QA dan kontrol Keluar.
- **Status sumber:** Pass
- **Referensi bukti:** B23, B24, B25
- **Batas penilaian:** Akun admin sudah tersedia dan keberhasilan login didukung bukti. Error saat refresh dinilai terpisah pada TC-09; data dashboard tidak diverifikasi ke database.

### PPL-03-TC-07 Kolom masih terisi setelah logout

- **Tujuan:** Mencatat keadaan formulir sesudah logout yang dilaporkan penguji.
- **Prasyarat/data uji tercatat:** Akun Admin QA; catatan menyebut Ingat saya tidak dicentang.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Catatan penguji menyebut logout dilakukan dan input akun sebelumnya masih terlihat.
2. Rekam formulir pada B26. Jeda antara logout dan pengambilan screenshot tidak dicatat.

- **Hasil yang diharapkan:** Kebijakan pengosongan isian serta pengaruh autofill belum ditetapkan. Isian formulir tidak digunakan sebagai satu-satunya ukuran penghentian sesi.
- **Hasil aktual tercatat:** B26 memperlihatkan email/password terisi, checkbox tidak dicentang, dan notifikasi “Login admin berhasil! Mengarahkan ke dashboard...”.
- **Status sumber:** Pass
- **Referensi bukti:** B26
- **Batas penilaian:** B26 belum memastikan keadaan sesudah logout atau sesi yang masih aktif. CM-01 mendukung pengalihan halaman setelah logout, tetapi tidak menetapkan urutan waktu B26 maupun aturan pengosongan kolom.
- **Verifikasi yang diperlukan:** Perlu konfirmasi penguji: urutan waktu B26, pengaruh autofill, dan kebijakan pengosongan kolom belum jelas.

### PPL-03-TC-08 Keadaan Ingat saya dan formulir setelah refresh

- **Tujuan:** Mencatat perilaku refresh, logout, dan pengisian ulang akun.
- **Prasyarat/data uji tercatat:** Catatan menyebut Ingat saya pernah dicentang, kemudian login, refresh dashboard, dan logout.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Rangkaian tersebut disebut dalam catatan sumber, tetapi urutan tiap percobaan belum dipisahkan.
2. Rekam keadaan formulir setelah rangkaian yang dicatat. Posisi checkbox pada setiap tahap tidak direkam secara terpisah.

- **Hasil yang diharapkan:** Perilaku penyimpanan isian dan sesi mengikuti kebijakan Ingat saya yang ditetapkan tim. Formulir kosong tidak dengan sendirinya membuktikan kegagalan pemulihan sesi.
- **Hasil aktual tercatat:** Menurut catatan penguji, admin yang sudah login tetap berada di dashboard setelah refresh meskipun Ingat saya tidak dicentang.
- **Status sumber:** Pass
- **Referensi bukti:** B27
- **Batas penilaian:** Penilaian fitur belum selesai. CM-03 menunjukkan dashboard tetap terbuka setelah refresh tanpa Ingat saya; keadaan sesi tersebut dipisahkan dari pengamatan isian formulir.
- **Verifikasi yang diperlukan:** Perlu konfirmasi penguji: bukti isian dan catatan sesi perlu dipisahkan; penilaian Ingat saya belum lengkap.

### PPL-03-TC-09 Hydration error saat refresh dashboard

- **Tujuan:** Memeriksa dashboard setelah refresh tanpa error runtime.
- **Prasyarat/data uji tercatat:** Admin sudah login dan dashboard terbuka. Lingkungan: Chrome 157.0.8103.38, Next.js 16.4.5, branch main, commit 703e35a. Jumlah pengulangan tidak dicatat.
- **URL:** http://127.0.0.1:3000/officemsga
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Menurut catatan penguji, dashboard admin direfresh.
2. Rekam indikator 1 Issue dan overlay error yang muncul pada dashboard.

- **Hasil yang diharapkan:** Dashboard dapat direfresh tanpa pesan hydration error.
- **Hasil aktual tercatat:** Overlay “Recoverable Error” menyatakan HTML server tidak cocok dengan klien. Cuplikan menunjuk Navbar.tsx (123:15); indikator menunjukkan 1 Issue.
- **Status sumber:** Fail
- **Referensi bukti:** B28, B29, B30
- **Batas penilaian:** Kegagalan hanya untuk perilaku refresh. Login berhasil pada TC-06 tetap dipertahankan. Lokasi Navbar.tsx:123 adalah petunjuk diagnosis, bukan kepastian penyebab.

### PPL-03-TC-10 Password salah pada admin terdaftar

- **Tujuan:** Memeriksa penolakan password salah pada akun admin terdaftar.
- **Prasyarat/data uji tercatat:** Email admin qa.admin@example.test. Catatan terbaru menyebut password yang digunakan sengaja salah; nilainya tidak dicantumkan.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Penguji mencatat percobaan password salah pada admin terdaftar.
2. Rekam respons penolakan pada B37 dengan nilai password disensor.

- **Hasil yang diharapkan:** Formulir menolak kredensial admin yang password-nya salah dan menampilkan pesan gagal login.
- **Hasil aktual tercatat:** B37 menampilkan pesan “Invalid credentials” pada formulir login admin dengan email qa.admin@example.test.
- **Status sumber:** Pass
- **Referensi bukti:** B37
- **Batas penilaian:** Didukung screenshot dan judul skenario pada laporan terbaru. Pemeriksaan akses endpoint terlindungi setelah percobaan ini belum tersedia.

### PPL-03-TC-11 Akun admin tidak terdaftar

- **Tujuan:** Melengkapi cakupan pengujian akun admin tidak terdaftar.
- **Prasyarat/data uji tercatat:** Email yang dipastikan tidak ada pada database QA.
- **URL:** http://127.0.0.1:3000/officemsga/login
- **Jenis catatan:** Rencana tambahan, belum dijalankan.

**Langkah yang direncanakan**

1. Gunakan email yang tidak terdaftar.
2. Isi password uji.
3. Kirim dan catat pesan serta akses setelah percobaan.

- **Hasil yang diharapkan:** Login ditolak dan sesi admin tidak dibuat.
- **Hasil aktual tercatat:** Terdapat pesan “Invalid credentials”.
- **Status sumber:** Pass
- **Referensi bukti:** Belum tersedia untuk skenario ini.
- **Batas penilaian:** Keberadaan email pada percobaan B13/B14 belum dikonfirmasi.
- **Verifikasi yang diperlukan:** Perlu konfirmasi penguji: sumber menyebut rencana belum dijalankan, tetapi status dan hasil aktual sudah terisi.

### PPL-03-TC-12 Logout admin dan penghentian akses

- **Tujuan:** Memeriksa akses langsung ke dashboard admin setelah logout.
- **Prasyarat/data uji tercatat:** Admin QA dengan email qa.admin@example.test sudah login dan berada di dashboard lokal /officemsga.
- **URL:** http://127.0.0.1:3000/officemsga
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Login admin dan buka dashboard, sesuai catatan penguji.
2. Keluar atau logout.
3. Buka langsung http://127.0.0.1:3000/officemsga.

- **Hasil yang diharapkan:** Setelah logout, dashboard admin tidak dapat diakses kembali tanpa login.
- **Hasil aktual tercatat:** Menurut catatan terbaru, akses langsung setelah logout tetap menampilkan halaman login dan tidak membuka dashboard.
- **Status sumber:** Pass
- **Referensi bukti:** CM-01
- **Batas penilaian:** Pass berdasarkan catatan manual terbaru. Screenshot urutan logout dan respons API/token belum tersedia; hasil ini tidak membuktikan pencabutan seluruh token di backend.

### PPL-03-TC-13 Pemulihan sesi admin dan Ingat saya

- **Tujuan:** Melengkapi cakupan pengujian pemulihan sesi admin dan ingat saya.
- **Prasyarat/data uji tercatat:** Admin telah login. Konfigurasi token tidak menetapkan kedaluwarsa otomatis. Kebijakan Ingat saya untuk browser baru dan pengujian durasi nyata belum ditetapkan atau dilaksanakan.
- **URL:** http://127.0.0.1:3000/officemsga
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Menurut CM-02, penguji sudah login admin dan berada di dashboard, lalu melakukan refresh.
2. Catat bahwa dashboard tetap terbuka saat refresh tanpa mencentang Ingat saya, sesuai CM-03.

- **Hasil yang diharapkan:** Sesi dipulihkan atau diakhiri sesuai kebutuhan yang disepakati.
- **Hasil aktual tercatat:** CM-02 dan CM-03 mencatat dashboard tetap terbuka setelah refresh, termasuk ketika Ingat saya tidak dicentang. Perbandingan lengkap kedua pilihan checkbox dan tutup/buka browser belum selesai.
- **Status sumber:** Pass
- **Referensi bukti:** CM-02, CM-03
- **Batas penilaian:** Pengujian lengkap fitur belum selesai. Hasil refresh tetap dicatat; isian formulir tidak disamakan dengan status sesi.
- **Verifikasi yang diperlukan:** Perlu konfirmasi penguji: refresh sudah dicatat; perbandingan checkbox, buka ulang browser, dan durasi sesi belum lengkap.

### PPL-03-TC-14 Akses langsung ke dashboard tanpa sesi admin

- **Tujuan:** Memeriksa pengalihan akses dashboard untuk pengguna tanpa sesi admin dan pengguna pembeli.
- **Prasyarat/data uji tercatat:** Jendela Incognito yang belum dipakai login Masga; sesi pembeli yang sudah login. URL dashboard http://127.0.0.1:3000/officemsga.
- **URL:** http://127.0.0.1:3000/officemsga
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Buka jendela Incognito yang belum dipakai login Masga.
2. Akses http://127.0.0.1:3000/officemsga.
3. Pada sesi pembeli yang sudah login, akses URL dashboard admin yang sama.

- **Hasil yang diharapkan:** Kedua kondisi tidak membuka dashboard admin dan diarahkan ke halaman login admin.
- **Hasil aktual tercatat:** Catatan terbaru menyatakan akses dari Incognito maupun akun pembeli diarahkan ke halaman login admin.
- **Status sumber:** Pass
- **Referensi bukti:** CM-04, CM-05
- **Batas penilaian:** Pass berdasarkan catatan manual untuk pengalihan halaman. Tidak ada screenshot tambahan atau bukti pemeriksaan semua endpoint admin.

### PPL-03-TC-15 Dashboard tetap terbuka setelah refresh

- **Tujuan:** Memeriksa apakah refresh mempertahankan halaman dashboard setelah login.
- **Prasyarat/data uji tercatat:** Admin telah login dan membuka dashboard; satu catatan menyebut Ingat saya tidak dicentang.
- **URL:** http://127.0.0.1:3000/officemsga
- **Jenis catatan:** Pengujian atau observasi manual terdokumentasi.

**Langkah yang tercatat**

1. Login admin dan buka dashboard.
2. Refresh dashboard; pada variasi yang dicatat, Ingat saya tidak dicentang.
3. Catat apakah pengguna masih berada di dashboard.

- **Hasil yang diharapkan:** Refresh pada keadaan login tersebut tetap menampilkan dashboard admin.
- **Hasil aktual tercatat:** CM-02 dan CM-03 menyatakan pengguna tetap berada di dashboard setelah refresh, termasuk tanpa mencentang Ingat saya.
- **Status sumber:** Pass
- **Referensi bukti:** CM-02, CM-03
- **Batas penilaian:** Pass terbatas pada halaman yang tetap terbuka menurut catatan manual. Bukti baru tidak menyatakan hydration error sudah hilang, tidak menguji tutup/buka browser, dan tidak membuktikan masa berlaku token. PPL-03-TC-09 tetap Fail.

## Bug dan observasi admin

### BUG-01 Hydration error saat refresh dashboard

| Informasi | Keterangan |
| --- | --- |
| Kasus terkait | PPL-03-TC-09 |
| Status pengujian | Fail |
| Status perbaikan | Terbuka; hasil uji perbaikan belum tersedia |
| Bukti | B28, B29, B30 |
| Prasyarat tercatat | Admin sudah login dan dashboard terbuka |
| Hasil yang diharapkan | Dashboard dapat dimuat ulang tanpa hydration error |
| Hasil aktual | Overlay Recoverable Error menyatakan HTML server tidak cocok dengan klien; indikator 1 Issue terlihat |
| Dampak terbukti | Pesan error development saat refresh; dampak pada transaksi, data, dan sesi belum dibuktikan |
| Frekuensi kejadian | [Perlu diisi penguji] |
| Prioritas usulan | P2 atau sedang, sesuai usulan pada laporan sumber; belum menjadi penetapan prioritas tim |
| Penanggung jawab usulan | Tim pengembang frontend; nama pelaksana [Perlu diisi penguji] |
| Tautan bug dan PR | [Perlu diisi penguji] |

Langkah reproduksi yang dirangkum dari catatan:

1. Login sebagai admin dan buka dashboard.
2. Refresh dashboard.
3. Amati indikator 1 Issue dan overlay error.

`Navbar.tsx:123` merupakan petunjuk lokasi pada stack, bukan penyebab yang telah dipastikan. Pengembang perlu menelusuri penyebabnya. Setelah perbaikan tersedia, QA perlu menguji login dan refresh sebagai dua kasus terpisah. Keberhasilan login TC-06 tetap dicatat; TC-15 tidak membuktikan bahwa BUG-01 sudah hilang.

### OBS-01 Isian formulir dan Ingat saya

B26 memperlihatkan isian email/password, checkbox tidak dicentang, serta notifikasi login berhasil. Catatan sumber menyebut keadaan setelah logout, tetapi urutan waktu bukti belum memastikan hal tersebut. B27 menunjukkan formulir kosong pada rangkaian lain.

CM-01 mendukung bahwa akses dashboard setelah logout diarahkan kembali ke login. CM-03 mendukung bahwa refresh ketika sudah login tetap membuka dashboard meskipun Ingat saya tidak dicentang. Kedua pengamatan itu tidak menetapkan apakah isian formulir wajib dikosongkan atau berapa lama sesi seharusnya bertahan.

Tim perlu mengonfirmasi arti Ingat saya, pengaruh autofill, aturan pengosongan kolom, masa berlaku sesi, dan perilaku setelah browser ditutup lalu dibuka kembali. Kolom yang masih terisi tidak cukup untuk menyimpulkan sesi masih aktif atau logout gagal.

### Temuan konfigurasi dan dugaan teknis

Laporan sumber mencatat konfigurasi Sanctum `expiration=null`, penerbitan token tanpa waktu kedaluwarsa khusus, dan penghapusan token aktif saat logout. Catatan ini merupakan informasi konfigurasi dari laporan sebelumnya, bukan hasil uji durasi sesi atau bukti pencabutan semua token. Penyebab hydration error masih berupa hal yang perlu ditelusuri, bukan temuan kode yang sudah terkonfirmasi.

## Indeks bukti khusus admin

| Referensi | Keterangan |
| --- | --- |
| B35 | Tampilan awal halaman login admin |
| B11, B12 | Validasi email/password admin kosong |
| B13, B14 | Penolakan kredensial admin; jenis kesalahan belum diisolasi |
| B15, B16 | Navigasi kembali ke beranda |
| B21 | Akun pembeli ditolak pada formulir admin |
| B23 | Notifikasi login admin berhasil |
| B24 | Dashboard admin |
| B25 | Identitas Admin QA dan kontrol Keluar |
| B26 | Formulir terisi dan notifikasi berhasil; waktu terhadap logout perlu konfirmasi |
| B27 | Formulir kosong pada rangkaian refresh/Ingat saya |
| B28, B29, B30 | Indikator dan overlay hydration error |
| B37 | Password salah pada admin terdaftar ditolak |
| CM-01 | Akses langsung dashboard setelah logout kembali ke login |
| CM-02 | Refresh setelah login tetap menampilkan dashboard |
| CM-03 | Refresh tanpa mencentang Ingat saya tetap menampilkan dashboard |
| CM-04 | Akses dashboard dari Incognito tanpa sesi diarahkan ke login admin |
| CM-05 | Akses dashboard dari sesi pembeli diarahkan ke login admin |

CM-01 sampai CM-05 merupakan catatan tertulis tanpa screenshot tambahan. Screenshot bernomor B tetap dirujuk pada laporan lengkap; nilai password dan token tidak disalin ke file Markdown ini.

## Tindak lanjut untuk tim

| Pelaksana usulan | Tindakan | Hasil yang perlu dicatat |
| --- | --- | --- |
| Pengembang frontend | Reproduksi dan tangani BUG-01 | Penyebab terkonfirmasi, perubahan terkait, dan versi perbaikan |
| QA | Uji ulang login dan refresh setelah perbaikan | Hasil terpisah untuk TC-06, TC-09, dan TC-15 |
| QA | Konfirmasi atau jalankan TC-11 memakai email yang dipastikan tidak terdaftar | Hasil login, keadaan akses, serta bukti; jangan menganggap B13/B14 otomatis membuktikan skenario ini |
| Tim dan pemilik kebutuhan | Tetapkan fungsi Ingat saya serta aturan masa sesi dan isian | Kriteria penerimaan yang disepakati |
| QA | Pisahkan percobaan checkbox dicentang/tidak, refresh, tutup/buka browser, dan logout | Urutan, data uji tanpa password, hasil, serta bukti setiap variasi |
| QA | Lengkapi pemeriksaan akses admin sesudah logout dan saat tidak berhak | Bukti antarmuka dan, bila masuk lingkup pengujian lanjutan, respons endpoint/token |
| QA dan tim | Selaraskan status TC-07, TC-08, TC-11, TC-13 serta rekap | Keputusan status akhir dan persetujuan penguji |
| Tim | Tautkan tugas, bug, PR, dan hasil uji ulang | Kriteria selesai dan keputusan penutupan tugas |

Daftar ini merupakan rencana tindak lanjut; tidak menyatakan pengujian tambahan atau perbaikan telah dilaksanakan.

## Acuan dokumentasi

- Sumber rincian dan bukti: [laporan_login_pembeli_admin_final.docx](https://chatgpt.com/library?file_id=libfile_ac4f74581308819184d7fe422381776a&account_id=personal), bagian pengujian admin, BUG-01, OBS-01, serta CM-01 sampai CM-05.
- Acuan ringkasan: [laporan_QA_Masga_Print_Store_format_kartu.docx](https://chatgpt.com/library?file_id=libfile_b5a3af12dc30819190478b7b4e1b924c&account_id=personal), kartu pengujian admin.
- Kriteria penerimaan resmi, tautan requirement, dan persetujuan penutupan: [Perlu diisi penguji].

**Rangkuman untuk tim:** Login admin sampai dashboard memiliki bukti berhasil; logout dan pembatasan akses didukung catatan manual. Hydration error saat refresh masih terbuka, sedangkan Ingat saya, akun tidak terdaftar, dan beberapa status perlu dikonfirmasi sebelum tugas ditutup.
