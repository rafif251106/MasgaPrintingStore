# Laporan QA - Pengujian Riwayat & Data Pelanggan (PPL-20-05)

| Informasi | Detail |
|---|---|
| **ID Tugas & Issue** | PPL-20-05 · Issue #154 |
| **Fitur / Modul** | Modul 7 — Dashboard & Pelanggan: Data & Riwayat Pelanggan |
| **Tanggal Pengujian** | 28 November 2026 |
| **Lingkungan Uji** | Windows, Google Chrome, Laravel (`http://127.0.0.1:8000`), Next.js (`http://localhost:3000`), SQLite (`ppl0105_qa.sqlite`) |
| **URL Pengujian** | `http://localhost:3000/officemsga/pelanggan` |
| **Metode & Alat Uji** | Blackbox Testing (Fungsional & Antarmuka) + Load Testing (**Apache JMeter 5.6.3**) |
| **Status Pengujian** | **Blackbox: PASS** <br> **JMeter Load Test: 100% Success Rate (`0.00%` Error dari 100 Samples)** |

---

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian *Quality Assurance* untuk tugas **PPL-20-05: Menguji Riwayat & Data Pelanggan** pada platform **Masga Print Store**. Pengujian dibagi menjadi dua bagian:
1. **Pengujian Blackbox (Fungsional & UI):** Memverifikasi keamanan akses (*route guard*), daftar pelanggan, akurasi kalkulasi jumlah pesanan & total belanja, fitur pencarian (`search` & `Reset`), pagination daftar pelanggan, serta modal detail & riwayat transaksi pelanggan.
2. **Pengujian Beban (*Load Testing* dengan Apache JMeter):** Mengukur keandalan dan waktu respons endpoint API `GET /api/admin/customers?per_page=12&page=1` dengan simulasi 20 pengguna konkuren (100 total sampel).

Secara keseluruhan, seluruh skenario blackbox yang diuji berjalan sesuai spesifikasi (**Pass**) dan pengujian beban JMeter mencatat **0.00% error** pada 100 permintaan API.

---

## 2. Hasil Pengujian Blackbox

| ID | Tahap & Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual & Verifikasi | Status |
|:---:|---|---|---|:---:|
| **TC-01** | **Keamanan & Akses (Guest & Pembeli)**<br>Akses langsung `http://localhost:3000/officemsga/pelanggan` tanpa login dan menggunakan akun `pembeli`. | Sistem menolak akses dan mengalihkan (*redirect*) ke halaman login panel admin (`/officemsga/login`). | Baik saat belum login maupun saat login sebagai `pembeli`, akses ke `/officemsga/pelanggan` otomatis dikembalikan ke `/officemsga/login`. | **Pass** |
| **TC-02** | **Daftar Pelanggan & Tombol Muat Ulang**<br>Login sebagai Admin, buka `/officemsga/pelanggan`, cek akun tanpa pesanan, dan klik **Muat ulang**. | Hanya menampilkan user `role = pembeli` yang pernah membuat pesanan; akun tester tanpa pesanan tidak muncul; tombol **Muat ulang** memuat data tanpa error. | Akun tester yang belum pernah membuat pesanan tidak muncul di daftar. Tombol **Muat ulang** berfungsi normal tanpa error. | **Pass** |
| **TC-03** | **Akurasi Ringkasan (`Jumlah Pesanan` & `Total Belanja`) & Modal Riwayat**<br>Membandingkan angka di tabel dengan database serta membuka modal **Riwayat**. | `Jumlah Pesanan` menghitung seluruh order; `Total Belanja` hanya menjumlahkan status terbayar (`paid`, `dikemas`, `dikirim`, `selesai`). Modal menampilkan detail status & mendukung pindah halaman riwayat. | Terverifikasi cocok 100% dengan database (lihat Bab 3). Modal **Riwayat** menampilkan status (*Selesai*, *Dibayar*, dll.) dan pagination di dalam modal berjalan lancar. | **Pass** |
| **TC-04a** | **Pencarian Berdasarkan Nama (Partial)**<br>Ketik `andh` lalu klik **Cari**. | Menampilkan pelanggan yang namanya mengandung `andh`. | Tampil 2 pelanggan (`andhika` dan `Andhika`) sesuai kata kunci. | **Pass** |
| **TC-04b** | **Pencarian Berdasarkan No. HP (Partial)**<br>Ketik `081` lalu klik **Cari**. | Menampilkan pelanggan dengan nomor telepon mengandung `081`. | Tampil 4 pelanggan yang memiliki nomor telepon berawalan `081`. | **Pass** |
| **TC-04c** | **Pencarian Berdasarkan Email (Partial)**<br>Ketik `nasrunbelajar@` lalu klik **Cari**. | Menampilkan pelanggan yang emailnya mengandung `nasrunbelajar@`. | Tampil 2 pelanggan dengan email `Nasrunbelajar@gmail.com` dan `nasrunbelajar@gmail.com`. | **Pass** |
| **TC-04d** | **Pencarian Tidak Ditemukan & Tombol Reset**<br>Ketik `abcd` lalu klik **Cari**, kemudian klik **Reset**. | Menampilkan *empty state* rapi saat tidak ditemukan, dan tombol **Reset** mengembalikan daftar penuh. | Muncul pesan *"Pelanggan tidak ditemukan — Tidak ada pelanggan yang cocok dengan kata kunci 'abcd'."*. Klik **Reset** langsung mengembalikan daftar semula. | **Pass** |
| **TC-05** | **Pagination Daftar Pelanggan**<br>Navigasi halaman pada total 16 pelanggan (`per_page = 12`). | Halaman 1 menampilkan 12 pelanggan; tombol **Berikutnya** berpindah ke halaman 2 yang menampilkan 4 pelanggan (`13–16 dari 16 pelanggan`). | Halaman `2 / 2` menampilkan `Menampilkan 13–16 dari 16 pelanggan` (*Test User*, *Nasrun*, *Nasrun*, *Andhika*). Tombol **Sebelumnya** & **Berikutnya** berfungsi normal. | **Pass** |

---

## 3. Verifikasi Akurasi Data terhadap Database (`ppl0105_qa.sqlite`)

Hasil pengecekan langsung pada tabel `users` dan `orders` di database lokal menunjukkan nilai pada antarmuka `/officemsga/pelanggan` **100% akurat** sesuai aturan bisnis (`total_spent` hanya menjumlahkan pesanan berstatus `paid`, `dikemas`, `dikirim`, `selesai`):

| Pelanggan | Email | Total Order (DB) | Order Terbayar (DB) | Total Belanja (DB) | Tampilan UI | Status |
|---|---|---:|---:|---:|---|:---:|
| `andhika` | `kakabarisan34@gmail.com` | 15 | 3 | Rp 157.300 | `15 pesanan` · `Rp 157.300` | **Sesuai** |
| `nasrungaming` | `nasrungaming@gmail.com` | 15 | 8 | Rp 1.025.000 | `15 pesanan` · `Rp 1.025.000` | **Sesuai** |
| `Test User` | `test@example.com` | 12 | 8 | Rp 1.025.000 | `12 pesanan` · `Rp 1.025.000` | **Sesuai** |
| `Nasrun` | `Nasrunbelajar@gmail.com` | 12 | 8 | Rp 1.025.000 | `12 pesanan` · `Rp 1.025.000` | **Sesuai** |
| `Nasrun` | `nasrunbelajar@gmail.com` | 12 | 8 | Rp 1.025.000 | `12 pesanan` · `Rp 1.025.000` | **Sesuai** |
| `Andhika` | `cincellenk@gmail.com` | 12 | 8 | Rp 1.025.000 | `12 pesanan` · `Rp 1.025.000` | **Sesuai** |

*(Catatan: Untuk kebutuhan pengujian pagination Tahap 5, ditambahkan data uji akun `user1`–`user10` dengan pesanan berstatus `selesai` sehingga total pelanggan aktif mencapai 16 akun / 2 halaman.)*

---

## 4. Hasil Pengujian Beban (*Apache JMeter*)

### A. Konfigurasi Pengujian
- **Alat Uji:** Apache JMeter 5.6.3
- **Target Endpoint:** `GET http://127.0.0.1:8000/api/admin/customers?per_page=12&page=1`
- **HTTP Header Manager:** `Accept: application/json` dan `Authorization: Bearer <admin_token>`
- **Skenario Beban (Thread Group):** `20` Threads (users), `5` detik Ramp-Up, `5` Loop Count (**Total = 100 Samples**)

### B. Hasil Metrik (*Aggregate Report*)

| Sampler Label | # Samples | Average (ms) | Median (ms) | 90% Line (ms) | 95% Line (ms) | 99% Line (ms) | Min (ms) | Max (ms) | Error % | Throughput | Received KB/s | Sent KB/s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **GET Daftar Pelanggan** | 100 | **7.178** | 8.579 | 9.171 | 9.286 | 9.382 | 407 | 9.393 | **0.00%** | **2,2/sec** | 12,64 | 0,54 |
| **TOTAL** | **100** | **7.178** | **8.579** | **9.171** | **9.286** | **9.382** | **407** | **9.393** | **0.00%** | **2,2/sec** | **12,64** | **0,54** |

### C. Analisis Kinerja
1. **Keandalan Fungsional (`0.00% Error`):** Seluruh 100 permintaan konkuren berhasil dilayani dengan sukses tanpa kegagalan otentikasi, timeout, maupun error server.
2. **Latensi pada Konkurensi Tinggi:** Waktu respons minimum tercatat **407 ms**, namun rata-rata (*Average*) meningkat menjadi **7.178 ms (~7,18 detik)** dan P95 mencapai **9.286 ms (~9,29 detik)** saat 20 thread berjalan bersamaan. Hal ini disebabkan oleh kombinasi query agregasi (`whereHas('orders')`, `withCount`, `withSum`, `withMax`) pada `CustomerController@index` serta penggunaan database **SQLite** lokal yang mengalami antrean penguncian (*read/write lock*) saat konkurensi tinggi.

---

## 5. Kesimpulan & Rekomendasi

1. **Kesiapan Fitur (Lulus Fungsional):** Modul **Data & Riwayat Pelanggan** (`/officemsga/pelanggan`) telah memenuhi seluruh kriteria pengujian fungsional: proteksi akses admin, penyaringan pelanggan yang pernah bertransaksi, akurasi perhitungan jumlah pesanan dan total belanja terbayar, pencarian parsial (nama/email/telepon), reset, pagination, serta modal detail riwayat transaksi.
2. **Rekomendasi Kinerja (Produksi):** Untuk lingkungan produksi dengan konkurensi tinggi, disarankan menggunakan RDBMS seperti **MySQL / PostgreSQL** serta menambahkan **indeks database** pada kolom `orders(user_id, status, created_at)` guna menekan latensi agregasi daftar pelanggan.
