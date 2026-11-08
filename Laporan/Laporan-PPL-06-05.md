# Laporan QA - Kelola Produk & Varian Stiker Admin

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-06-05 |
| **Fitur** | Kelola Produk & Varian Stiker (Admin) |
| **Tanggal Pengujian** | 8 November 2026 |
| **Sumber Catatan** | Dokumen Pengujian Kelola Produk (`.docx`) |
| **URL Pengujian** | `http://localhost:3000/officemsga/produk` |
| **Status Keseluruhan** | **10 / 10 Pass (100% Lulus Pengujian)** |

---

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian jaminan kualitas (*Quality Assurance*) untuk modul **Kelola Produk & Varian Stiker** pada panel pengelola (*Office MSGA*) platform e-commerce **Masga Print Store**. 

Pengujian berfokus pada verifikasi fungsionalitas utama yang mencakup:
1. Sinkronisasi data antara ringkasan metrik (*Total Produk*, *Produk Aktif*, *Peringatan Stok*, *Total Stok Bahan*) dengan data tabel produk.
2. Fungsionalitas pengeditan stok dan pembaruan metrik secara *real-time*.
3. Perhitungan otomatis margin keuntungan varian (*Harga Jual* dikurangi *Harga Modal*).
4. Siklus penambahan dan penghapusan produk katalog (*Create & Delete Product*).
5. Penambahan varian ukuran baru serta penyesuaian dimensi dan stok per varian.
6. Tampilan dinamis rentang harga (*Price Range*) untuk produk dengan multi-varian.
7. Fungsionalitas pemfilteran katalog berdasarkan kategori produk dan status publikasi (Aktif / Nonaktif).
8. Fungsionalitas pengurutan (*Sorting*) produk berdasarkan volume stok terbanyak.

Berdasarkan 10 bukti visual yang dievaluasi, seluruh fitur yang diuji berfungsi sesuai dengan spesifikasi kebutuhan pengguna (*acceptance criteria*) tanpa adanya kegagalan fungsional kritis.

---

## 2. Hasil Pengujian (Test Results)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Bukti |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **TC-01** | Sinkronisasi & Akurasi Metrik Ringkasan Stok | Angka pada kartu ringkasan (Total Produk, Produk Aktif, Peringatan Stok, Total Stok Bahan) sesuai dan akurat dengan data pada tabel produk di bawahnya. | Nilai metrik: Total Produk = 6, Produk Aktif = 6, Peringatan Stok = 1 (Sticker Vinyl Premium = 4 pcs ≤ ambang batas), dan Total Stok Bahan = 3.354 pcs (700 + 350 + 650 + 4 + 1.200 + 450). Seluruh nilai terbukti cocok 100% dengan tabel. | **Pass** | [B01](#b01-sinkronisasi--akurasi-metrik-ringkasan-stok) |
| **TC-02** | Edit Stok Produk & Pembaruan Real-time | Data stok produk pada tabel dapat diedit dan perubahan stok langsung memperbarui total stok bahan pada kartu metrik. | Stok *Sticker Transparan Bening* berhasil diubah dari 700 pcs menjadi 500 pcs. Nilai *Total Stok Bahan* pada kartu metrik langsung berkurang otomatis dari 3.354 menjadi 3.154 pcs (-200 pcs). | **Pass** | [B02](#b02-edit-stok-produk--pembaruan-real-time) |
| **TC-03** | Perhitungan Otomatis Margin Untung Varian | Sistem menghitung dan menampilkan margin keuntungan secara otomatis dan akurat dari selisih harga jual dikurangi harga modal (`Harga Jual - Harga Modal`). | Pada modal *Ubah Informasi Produk*, input Harga Jual Rp 28.000 dan Harga Modal Rp 12.000 secara otomatis menghasilkan kalkulasi Margin Untung sebesar **Rp 16.000** (28.000 - 12.000). Formula sistem berjalan akurat. | **Pass** | [B03](#b03-perhitungan-otomatis-margin-untung-varian) |
| **TC-04** | Penambahan Produk Baru ke Katalog | Produk baru berhasil ditambahkan melalui form admin, memunculkan notifikasi sukses, dan otomatis menambah jumlah produk di sistem dan katalog. | Produk baru *"Stiker Bulat"* (Kategori: Label Kemasan, Rp 9.000, 400 pcs) berhasil ditambahkan. Muncul banner hijau sukses. Metrik Total Produk naik menjadi 7, Produk Aktif menjadi 7, dan Total Stok Bahan naik menjadi 3.554 pcs. | **Pass** | [B04](#b04-penambahan-produk-baru-ke-katalog) |
| **TC-05** | Penghapusan Produk dari Katalog | Produk yang dipilih berhasil dihapus dari sistem, memunculkan notifikasi sukses, dan mengurangi jumlah produk serta stok terkait. | Produk *"Stiker Bulat"* berhasil dihapus dari katalog. Muncul notifikasi banner hijau *"Produk berhasil dihapus dari katalog."*. Total Produk dan Produk Aktif berkurang kembali menjadi 6, serta Total Stok Bahan kembali menjadi 3.154 pcs. | **Pass** | [B05](#b05-penghapusan-produk-dari-katalog) |
| **TC-06** | Penambahan Varian Ukuran & Dimensi Baru | Admin dapat menambahkan varian ukuran baru pada suatu produk lengkap dengan label, dimensi (P x L mm), jumlah stok, dan harga. | Pada produk *Sticker Transparan Bening*, berhasil ditambahkan varian kedua (Varian 1: 5 x 6 cm / 50 pcs / Rp 9.000; Varian 2: 5 x 5 cm / 500 pcs). Terdapat tombol aksi Hapus varian dan kalkulasi margin individual. | **Pass** | [B06](#b06-penambahan-varian-ukuran--dimensi-baru) |
| **TC-07** | Tampilan Rentang Harga Multi-Varian | Jika suatu produk memiliki lebih dari 1 varian dengan harga berbeda, kolom rentang harga menampilkan format rentang `Harga Terendah – Harga Tertinggi`. | Pada baris produk *Sticker Transparan Bening* (kini berlabel *2 varian ukuran*), kolom **RENTANG HARGA** secara otomatis berubah menampilkan format rentang **Rp 9.000 – 20.000**, serta total stok terakumulasi menjadi 550 pcs. | **Pass** | [B07](#b07-tampilan-rentang-harga-multi-varian) |
| **TC-08** | Filter Produk Berdasarkan Kategori | Tabel produk dapat difilter berdasarkan kategori tertentu dan hanya menampilkan produk yang sesuai kategori yang dipilih. | Saat filter kategori dipilih **"Label Kemasan"**, tabel hanya menampilkan produk dengan kategori tersebut (*Label Kemasan Kraft*). Produk dari kategori lain otomatis disembunyikan. | **Pass** | [B08](#b08-filter-produk-berdasarkan-kategori) |
| **TC-09** | Filter Produk Berdasarkan Status Tayang | Tabel produk dapat difilter berdasarkan status keaktifan tayang (*Semua Status*, *Aktif*, *Nonaktif*). | Saat filter status diubah menjadi **"Nonaktif"**, tabel hanya menampilkan produk berstatus Nonaktif (*Sticker Transparan Bening* dengan badge abu-abu). Metrik *Produk Aktif* juga secara konsisten berkurang menjadi 5. | **Pass** | [B09](#b09-filter-produk-berdasarkan-status-tayang) |
| **TC-10** | Pengurutan Produk (Sorting) Berdasarkan Stok | Tabel produk dapat diurutkan berdasarkan kriteria pilihan, misalnya dari stok terbanyak ke terkecil (*Stok Terbanyak*). | Saat opsi sort dipilih **"Stok Terbanyak"**, daftar produk terurut sempurna secara *descending*: 1.200 pcs, 650 pcs, 550 pcs, 450 pcs, hingga 350 pcs. | **Pass** | [B10](#b10-pengurutan-produk-sorting-berdasarkan-stok) |

---

## 3. Analisis & Penjelasan Hasil Pengujian

### 3.1. Akurasi & Konsistensi Kartu Metrik Ringkasan (TC-01, TC-02, TC-04, TC-05)
Sistem memiliki mekanisme reaktivitas data yang sangat baik antara kartu metrik atas (*Header Summary Cards*) dengan data pada tabel:
- **Total Produk & Produk Aktif**: Menghitung secara tepat jumlah baris produk terdaftar. Saat produk bertambah (TC-04), metrik bertambah dari 6 ke 7. Saat dihapus (TC-05), metrik berkurang kembali ke 6. Saat 1 produk dinonaktifkan (TC-09), metrik produk aktif berkurang menjadi 5 sementara total produk tetap 6.
- **Peringatan Stok Menipis**: Kartu metrik *Peringatan Stok* secara presisi mendeteksi varian yang memiliki stok $\le$ batas minimum (*threshold*), yaitu *Sticker Vinyl Premium* (4 pcs).
- **Akumulasi Stok Bahan**: Total stok bahan dihitung secara dinamis dari penjumlahan stok seluruh produk/varian (700 + 350 + 650 + 4 + 1.200 + 450 = 3.354 pcs). Pengurangan stok pada TC-02 sebesar 200 pcs langsung merefleksikan total menjadi 3.154 pcs.

### 3.2. Manajemen Produk & Varian (TC-03, TC-06, TC-07)
- **Kalkulasi Margin Keuntungan**: Sistem secara otomatis mengurangkan *Harga Modal* dari *Harga Jual*. Pada Varian 1 (TC-03), Rp 28.000 - Rp 12.000 menghasilkan margin Rp 16.000. Pada TC-06, Rp 9.000 - Rp 2.000 menghasilkan margin Rp 7.000.  
  *(Catatan QA: Teks pada catatan dokumen penguji tertulis `harga jual * harga modal`, hal ini teridentifikasi sebagai kesalahan pengetikan/typo pada catatan penguji, karena implementasi sistem pada tangkapan layar sudah benar-benar menerapkan rumus selisih keuntungan `Harga Jual - Harga Modal`)*.
- **Dukungan Multi-Varian**: Admin dapat menambahkan varian dengan dimensi berbeda (P x L mm). Ketika produk memiliki lebih dari satu varian, sistem menampilkan *price range* (Rp 9.000 – 20.000) dan mengagregasikan total stok seluruh varian menjadi 550 pcs pada tabel utama.

### 3.3. Kontrol Navigasi, Filter, & Sorting (TC-08, TC-09, TC-10)
- **Filter Kategori & Status**: Bekerja secara responsif tanpa merusak tata letak antarmuka. Filter kategori menyaring produk secara eksklusif (misal: *Label Kemasan*), dan filter status menampilkan produk yang dinonaktifkan dengan badge visual yang jelas.
- **Sorting Data**: Pengurutan berdasarkan stok terbanyak (*Stok Terbanyak*) berhasil menata baris tabel dari stok tertinggi (1.200 pcs) hingga terendah (350 pcs) dengan urutan matematika yang presisi.

---

## 4. Temuan QA & Rekomendasi Tindak Lanjut

1. **Catatan Observasi — Indikator Isu Development (Next.js)**:
   - Pada tangkapan layar B04 hingga B10, terlihat badge indikator merah bertuliskan **`1 Issue`** di pojok kiri bawah (bagian *dev overlay* Next.js Turbopack).
   - **Rekomendasi**: Tim pengembang disarankan untuk memeriksa *terminal console* atau *browser devtools* untuk memastikan isu tersebut hanya berupa *warning* kecil (seperti *key prop* list atau *hydration warning*) dan memastikan aplikasi bebas error saat di-*build* ke lingkungan produksi (`npm run build`).
2. **Koreksi Dokumentasi**:
   - Catatan pengujian pada dokumen sumber menyebutkan *"Margin untung dihitung otomatis dari harga jual * harga modal"*. Secara akuntansi dan implementasi kode, rumus yang benar adalah pengurangan (`Harga Jual - Harga Modal`). Hasil pengujian dinyatakan **Lulus** karena implementasi sistem sudah tepat.
3. **Pengujian Tambahan yang Direkomendasikan**:
   - Melakukan pengujian validasi batas (*boundary testing*), seperti mencegah input harga modal yang lebih besar dari harga jual, mencegah input nilai negatif, serta memastikan batas maksimal karakter pada nama produk dan label varian.