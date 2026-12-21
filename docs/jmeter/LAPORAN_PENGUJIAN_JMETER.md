# Laporan Pengujian Performa Aplikasi (Apache JMeter)

Dokumen ini berisi hasil pengujian performa (*load & stress testing*) pada aplikasi **Masga Printing Store** yang sudah di-deploy menggunakan **Apache JMeter 5.6.3**.

---

## 1. Lingkungan dan Parameter Pengujian

| Komponen | Keterangan |
|---|---|
| **Frontend** | `https://masga-printing-store.vercel.app` (Vercel) |
| **Backend API** | `https://bemasga.linsofc.my.id/api` (Laravel) |
| **Tools** | Apache JMeter 5.6.3 (Non-GUI) dan OpenJDK 17 |
| **Periode Pengujian** | 14 – 15 Desember 2026 |
| **Jumlah User (Threads)** | `30`, `100`, `250`, `500`, dan `1000` user bersamaan |
| **Loop Count** | `1` kali per user |

Pengaturan *Ramp-Up Period* untuk setiap skenario beban:
- **30 user:** 5 detik
- **100 user:** 15 detik
- **250 user:** 25 detik
- **500 user:** 40 detik
- **1000 user:** 60 detik

---

## 2. Pembagian Penguji dan Jadwal per Sprint

| Sprint | Modul yang Diuji | Penguji (PIC) | Tanggal Pengujian | Laporan Terpisah |
|---|---|---|---|---|
| **Sprint 1** | Autentikasi dan Katalog Produk | Saiful Rijal | 14 Desember 2026 | [LAPORAN_JMETER_SPRINT_1.md](LAPORAN_JMETER_SPRINT_1.md) |
| **Sprint 2** | Transaksi dan Rule-Based System | M. Andhika Erdy Rabbani | 14 Desember 2026 | [LAPORAN_JMETER_SPRINT_2.md](LAPORAN_JMETER_SPRINT_2.md) |
| **Sprint 3** | Manajemen Pesanan Pembeli dan Penjual | Mohammad Jefri Yusuf | 15 Desember 2026 | [LAPORAN_JMETER_SPRINT_3.md](LAPORAN_JMETER_SPRINT_3.md) |
| **Sprint 4** | Dashboard dan Data Pelanggan | Moh. Rafif Zaki | 15 Desember 2026 | [LAPORAN_JMETER_SPRINT_4.md](LAPORAN_JMETER_SPRINT_4.md) |

---

## 3. Daftar Pengujian per Sprint

Endpoint admin (`/api/admin/*`) diakses menggunakan token Bearer dari hasil login admin, sedangkan endpoint `POST` yang membuat data transaksi baru tidak dijalankan pada beban massal agar tidak memenuhi database produksi.

1. **Sprint 1: Autentikasi dan Katalog Produk (`sprint1.jmx`, 8 request per user)**
   - Frontend: `GET /`, `GET /login`, `GET /officemsga/login`, `GET /produk/8`
   - Backend API: `GET /api/categories`, `GET /api/products?per_page=50&sort=latest`, `GET /api/products/8`, `GET /api/admin/products`
2. **Sprint 2: Transaksi dan Rule-Based System (`sprint2.jmx`, 7 request per user)**
   - Frontend: `GET /keranjang`, `GET /checkout`, `GET /officemsga/peringatan-stok`, `GET /officemsga/diskon`
   - Backend API: `GET /api/store/checkout-config`, `GET /api/admin/stock-alerts`, `GET /api/admin/discount-rules`
3. **Sprint 3: Manajemen Pesanan Pembeli dan Penjual (`sprint3.jmx`, 8 request per user)**
   - Frontend: `GET /pesanan`, `GET /officemsga/pesanan`, `GET /officemsga/pengaturan-toko`, `GET /officemsga/email`
   - Backend API: `GET /api/store/status`, `GET /api/admin/orders`, `GET /api/admin/notifications/stats`, `GET /api/admin/orders/auto-cancel-stats`
4. **Sprint 4: Dashboard dan Data Pelanggan (`sprint4.jmx`, 5 request per user)**
   - Frontend: `GET /officemsga`, `GET /officemsga/laporan`, `GET /officemsga/pelanggan`
   - Backend API: `GET /api/admin/dashboard/sales`, `GET /api/admin/customers`

---

## 4. Hasil Pengujian per Sprint

### 4.1 Sprint 1 — Autentikasi dan Katalog Produk
- **Penguji:** Saiful Rijal
- **Tanggal:** 14 Desember 2026

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 240 | 0 | 0.00% | 2064 | 58 | 7853 | 5426 | 10.26 |
| 100 | 15s | 800 | 0 | 0.00% | 560 | 37 | 3942 | 1158 | 52.45 |
| 250 | 25s | 2000 | 0 | 0.00% | 879 | 42 | 2906 | 1838 | 62.93 |
| 500 | 40s | 4000 | 0 | 0.00% | 90 | 36 | 1151 | 136 | 99.26 |
| 1000 | 60s | 8000 | 1 | 0.01% | 1980 | 36 | 7771 | 4948 | 106.82 |

### 4.2 Sprint 2 — Transaksi dan Rule-Based System
- **Penguji:** M. Andhika Erdy Rabbani
- **Tanggal:** 14 Desember 2026

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 210 | 0 | 0.00% | 81 | 38 | 568 | 132 | 40.91 |
| 100 | 15s | 700 | 0 | 0.00% | 90 | 37 | 4195 | 126 | 46.22 |
| 250 | 25s | 1750 | 0 | 0.00% | 95 | 36 | 1133 | 136 | 69.69 |
| 500 | 40s | 3500 | 0 | 0.00% | 128 | 36 | 1746 | 272 | 78.93 |
| 1000 | 60s | 7000 | 0 | 0.00% | 90 | 35 | 775 | 135 | 116.20 |

### 4.3 Sprint 3 — Manajemen Pesanan Pembeli dan Penjual
- **Penguji:** Mohammad Jefri Yusuf
- **Tanggal:** 15 Desember 2026

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 240 | 0 | 0.00% | 86 | 37 | 592 | 139 | 45.04 |
| 100 | 15s | 800 | 0 | 0.00% | 82 | 37 | 618 | 138 | 52.39 |
| 250 | 25s | 2000 | 0 | 0.00% | 120 | 35 | 1119 | 221 | 78.93 |
| 500 | 40s | 4000 | 0 | 0.00% | 95 | 36 | 1214 | 163 | 99.00 |
| 1000 | 60s | 8000 | 1 | 0.01% | 787 | 36 | 5423 | 1872 | 120.49 |

### 4.4 Sprint 4 — Dashboard dan Data Pelanggan
- **Penguji:** Moh. Rafif Zaki
- **Tanggal:** 15 Desember 2026

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 150 | 0 | 0.00% | 91 | 38 | 579 | 142 | 29.33 |
| 100 | 15s | 500 | 0 | 0.00% | 92 | 37 | 1145 | 130 | 33.25 |
| 250 | 25s | 1250 | 0 | 0.00% | 196 | 37 | 2582 | 474 | 49.84 |
| 500 | 40s | 2500 | 0 | 0.00% | 640 | 36 | 8801 | 1737 | 62.29 |
| 1000 | 60s | 5000 | 0 | 0.00% | 142 | 36 | 2120 | 293 | 81.40 |

---

## 5. Ringkasan Hasil Pengujian

1. Pada pengujian beban **30, 100, 250, dan 500 user**, seluruh sprint berhasil dijalankan tanpa error (**0.00%**).
2. Pada pengujian beban **1000 user**, Sprint 2 dan Sprint 4 tetap **0.00% error**. Sprint 1 dan Sprint 3 masing-masing hanya mengalami **1 error (0.01%)** dari total 8.000 request.
3. Rata-rata waktu respons (*Average*) pada beban 30 sampai 500 user sebagian besar berada di bawah **650 ms**, kecuali pada pengujian awal Sprint 1 (30 user) sebesar **2.064 ms**.
4. Nilai *throughput* meningkat seiring bertambahnya jumlah user, hingga mencapai **120,49 req/s** pada Sprint 3 dan **116,20 req/s** pada Sprint 2 di skenario 1000 user.
5. Dari hasil tersebut, aplikasi Masga Printing Store sudah cukup stabil untuk melayani pengguna secara bersamaan hingga 1000 request per skenario.

---

## 6. Lampiran File

- File skenario JMeter: `docs/jmeter/sprint1.jmx` sampai `docs/jmeter/sprint4.jmx`
- Ringkasan data JSON: `docs/jmeter/summary.json`
- Hasil mentah pengujian: `docs/jmeter/results/<sprint>-<users>.jtl`
- Laporan HTML JMeter: `docs/jmeter/reports/<sprint>-<users>/index.html`
