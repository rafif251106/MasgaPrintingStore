# Laporan Pengujian Performa JMeter — Sprint 1

## 1. Informasi Pengujian

| Komponen | Keterangan |
|---|---|
| **Sprint** | Sprint 1 (Autentikasi dan Katalog Produk) |
| **Penguji (PIC)** | Saiful Rijal |
| **Tanggal Pengujian** | 14 Desember 2026 |
| **Frontend** | `https://masga-printing-store.vercel.app` |
| **Backend API** | `https://bemasga.linsofc.my.id/api` |
| **Tools** | Apache JMeter 5.6.3 (Non-GUI) dan OpenJDK 17 |
| **File Skenario** | `docs/jmeter/sprint1.jmx` |

---

## 2. Daftar Endpoint yang Diuji

Setiap virtual user menjalankan **8 request** berikut sebanyak 1 kali (*loop = 1*):

1. `GET /` — Halaman Beranda (PPL-04)
2. `GET /login` — Halaman Login Pembeli (PPL-01)
3. `GET /officemsga/login` — Halaman Login Admin (PPL-03)
4. `GET /produk/8` — Halaman Detail Produk (PPL-05)
5. `GET /api/categories` — API Kategori Publik (PPL-04)
6. `GET /api/products?per_page=50&sort=latest` — API Katalog Produk (PPL-04)
7. `GET /api/products/8` — API Detail Produk (PPL-05)
8. `GET /api/admin/products` — API Kelola Produk Admin dengan Bearer Token (PPL-06)

---

## 3. Hasil Pengujian (30, 100, 250, 500, dan 1000 Users)

| Users | Ramp-Up | Samples | Errors | Error % | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Throughput (req/s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 30 | 5s | 240 | 0 | 0.00% | 2064 | 58 | 7853 | 5426 | 10.26 |
| 100 | 15s | 800 | 0 | 0.00% | 560 | 37 | 3942 | 1158 | 52.45 |
| 250 | 25s | 2000 | 0 | 0.00% | 879 | 42 | 2906 | 1838 | 62.93 |
| 500 | 40s | 4000 | 0 | 0.00% | 90 | 36 | 1151 | 136 | 99.26 |
| 1000 | 60s | 8000 | 1 | 0.01% | 1980 | 36 | 7771 | 4948 | 106.82 |

---

## 4. Kesimpulan Sprint 1

- Pada beban **30, 100, 250, dan 500 user**, seluruh request berjalan dengan **0.00% error**.
- Pada beban **1000 user** (8.000 samples), tercatat hanya **1 error (0.01%)** dengan *throughput* mencapai **106,82 req/s**.
- Fitur autentikasi, beranda, katalog publik, detail produk, dan endpoint produk admin pada Sprint 1 dapat menangani lonjakan trafik hingga 1000 user bersamaan dengan baik.
