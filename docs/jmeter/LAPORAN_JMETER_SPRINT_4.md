# Laporan Pengujian Performa JMeter — Sprint 4

## 1. Informasi Pengujian

| Komponen | Keterangan |
|---|---|
| **Sprint** | Sprint 4 (Dashboard dan Data Pelanggan) |
| **Penguji (PIC)** | Moh. Rafif Zaki |
| **Tanggal Pengujian** | 15 Desember 2026 |
| **Frontend** | `https://masga-printing-store.vercel.app` |
| **Backend API** | `https://bemasga.linsofc.my.id/api` |
| **Tools** | Apache JMeter 5.6.3 (Non-GUI) dan OpenJDK 17 |
| **File Skenario** | `docs/jmeter/sprint4.jmx` |

---

## 2. Daftar Endpoint yang Diuji

Setiap virtual user menjalankan **5 request** berikut sebanyak 1 kali (*loop = 1*):

1. `GET /officemsga` — Halaman Dashboard Admin (PPL-19)
2. `GET /officemsga/laporan` — Halaman Laporan Penjualan (PPL-19)
3. `GET /officemsga/pelanggan` — Halaman Riwayat & Data Pelanggan (PPL-20)
4. `GET /api/admin/dashboard/sales` — API Agregasi Penjualan Admin dengan Bearer Token (PPL-19)
5. `GET /api/admin/customers` — API Daftar & Ringkasan Pelanggan dengan Bearer Token (PPL-20)

---

## 3. Hasil Pengujian (30, 100, 250, 500, dan 1000 Users)

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 150 | 0 | 0.00% | 91 | 38 | 579 | 142 | 29.33 |
| 100 | 15s | 500 | 0 | 0.00% | 92 | 37 | 1145 | 130 | 33.25 |
| 250 | 25s | 1250 | 0 | 0.00% | 196 | 37 | 2582 | 474 | 49.84 |
| 500 | 40s | 2500 | 0 | 0.00% | 640 | 36 | 8801 | 1737 | 62.29 |
| 1000 | 60s | 5000 | 0 | 0.00% | 142 | 36 | 2120 | 293 | 81.40 |

---

## 4. Kesimpulan Sprint 4

- Dari beban **30 sampai 1000 user** (total 5.000 samples pada 1000 user), seluruh skenario berjalan dengan **0.00% error**.
- *Throughput* meningkat bertahap dari **29,33 req/s** (30 user) hingga **81,40 req/s** (1000 user).
- Halaman dan API dashboard penjualan maupun data pelanggan dapat melayani permintaan bersamaan hingga 1000 user tanpa kegagalan.
