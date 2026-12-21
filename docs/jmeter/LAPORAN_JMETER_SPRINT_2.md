# Laporan Pengujian Performa JMeter — Sprint 2

## 1. Informasi Pengujian

| Komponen | Keterangan |
|---|---|
| **Sprint** | Sprint 2 (Transaksi dan Rule-Based System) |
| **Penguji (PIC)** | M. Andhika Erdy Rabbani |
| **Tanggal Pengujian** | 14 Desember 2026 |
| **Frontend** | `https://masga-printing-store.vercel.app` |
| **Backend API** | `https://bemasga.linsofc.my.id/api` |
| **Tools** | Apache JMeter 5.6.3 (Non-GUI) dan OpenJDK 17 |
| **File Skenario** | `docs/jmeter/sprint2.jmx` |

---

## 2. Daftar Endpoint yang Diuji

Setiap virtual user menjalankan **7 request** berikut sebanyak 1 kali (*loop = 1*):

1. `GET /keranjang` — Halaman Keranjang Belanja (PPL-07)
2. `GET /checkout` — Halaman Checkout (PPL-08)
3. `GET /officemsga/peringatan-stok` — Halaman Peringatan Stok Menipis (PPL-17)
4. `GET /officemsga/diskon` — Halaman Diskon Otomatis (PPL-18)
5. `GET /api/store/checkout-config` — API Konfigurasi Checkout (PPL-08)
6. `GET /api/admin/stock-alerts` — API Peringatan Stok Admin dengan Bearer Token (PPL-17)
7. `GET /api/admin/discount-rules` — API Aturan Diskon Otomatis Admin dengan Bearer Token (PPL-18)

---

## 3. Hasil Pengujian (30, 100, 250, 500, dan 1000 Users)

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 210 | 0 | 0.00% | 81 | 38 | 568 | 132 | 40.91 |
| 100 | 15s | 700 | 0 | 0.00% | 90 | 37 | 4195 | 126 | 46.22 |
| 250 | 25s | 1750 | 0 | 0.00% | 95 | 36 | 1133 | 136 | 69.69 |
| 500 | 40s | 3500 | 0 | 0.00% | 128 | 36 | 1746 | 272 | 78.93 |
| 1000 | 60s | 7000 | 0 | 0.00% | 90 | 35 | 775 | 135 | 116.20 |

---

## 4. Kesimpulan Sprint 2

- Dari beban **30 sampai 1000 user** (total 7.000 samples pada 1000 user), seluruh skenario berjalan dengan **0.00% error**.
- Rata-rata waktu respons stabil sangat cepat di kisaran **81 – 128 ms**, dengan *throughput* tertinggi **116,20 req/s** pada 1000 user.
- Halaman keranjang, checkout, serta fitur *rule-based* peringatan stok dan diskon otomatis berfungsi stabil di seluruh level beban.
