# Laporan Pengujian Performa JMeter — Sprint 3

## 1. Informasi Pengujian

| Komponen | Keterangan |
|---|---|
| **Sprint** | Sprint 3 (Manajemen Pesanan Pembeli dan Penjual) |
| **Penguji (PIC)** | Mohammad Jefri Yusuf |
| **Tanggal Pengujian** | 15 Desember 2026 |
| **Frontend** | `https://masga-printing-store.vercel.app` |
| **Backend API** | `https://bemasga.linsofc.my.id/api` |
| **Tools** | Apache JMeter 5.6.3 (Non-GUI) dan OpenJDK 17 |
| **File Skenario** | `docs/jmeter/sprint3.jmx` |

---

## 2. Daftar Endpoint yang Diuji

Setiap virtual user menjalankan **8 request** berikut sebanyak 1 kali (*loop = 1*):

1. `GET /pesanan` — Halaman Riwayat Pesanan Pembeli (PPL-10)
2. `GET /officemsga/pesanan` — Halaman Daftar Pesanan Admin (PPL-13)
3. `GET /officemsga/pengaturan-toko` — Halaman Pengaturan Toko & Mode Libur (PPL-14)
4. `GET /officemsga/email` — Halaman Email Pelanggan (PPL-15)
5. `GET /api/store/status` — API Status Toko Libur (PPL-14)
6. `GET /api/admin/orders` — API Daftar Pesanan Admin dengan Bearer Token (PPL-13)
7. `GET /api/admin/notifications/stats` — API Statistik Notifikasi Email dengan Bearer Token (PPL-15)
8. `GET /api/admin/orders/auto-cancel-stats` — API Statistik Auto-Cancel Pesanan dengan Bearer Token (PPL-16)

---

## 3. Hasil Pengujian (30, 100, 250, 500, dan 1000 Users)

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 240 | 0 | 0.00% | 86 | 37 | 592 | 139 | 45.04 |
| 100 | 15s | 800 | 0 | 0.00% | 82 | 37 | 618 | 138 | 52.39 |
| 250 | 25s | 2000 | 0 | 0.00% | 120 | 35 | 1119 | 221 | 78.93 |
| 500 | 40s | 4000 | 0 | 0.00% | 95 | 36 | 1214 | 163 | 99.00 |
| 1000 | 60s | 8000 | 1 | 0.01% | 787 | 36 | 5423 | 1872 | 120.49 |

---

## 4. Kesimpulan Sprint 3

- Pada beban **30, 100, 250, dan 500 user**, seluruh skenario berjalan dengan **0.00% error** dan rata-rata waktu respons **82 – 120 ms**.
- Pada beban **1000 user** (8.000 samples), hanya terjadi **1 error (0.01%)** dengan *throughput* tertinggi di antara semua sprint sebesar **120,49 req/s**.
- Modul manajemen pesanan, status toko libur, statistik notifikasi, dan auto-cancel berjalan stabil hingga beban 1000 user.
