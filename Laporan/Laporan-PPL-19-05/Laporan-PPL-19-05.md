# Laporan QA - Pengujian Kinerja & Beban Dashboard Penjualan (PPL-19-05)

| Informasi | Detail |
|---|---|
| **ID Tugas & WBS** | PPL-19-05 / 1.7.1.5 |
| **Fitur / Modul** | Modul 7 — Dashboard & Pelanggan: Screen Dashboard Penjualan |
| **User Story Induk** | PPL-19A (Melihat total penjualan harian, ranking produk terlaris, dan grafik pendapatan) |
| **Tanggal Pengujian** | 27 November 2026 |
| **Penguji (QA)** | Moh. Rafif Zaki |
| **Metode & Alat Uji** | Performance, Stress, & Load Testing menggunakan **Apache JMeter** |
| **Sumber Data Hasil Uji** | `Laporan/Laporan-PPL-19-05/PPL-19-05-Table.jmx` (130 HTTP Requests) |
| **Status Pengujian** | **Fungsional: 100% PASS (0% Error Rate)** <br> **Non-Fungsional: CONDITIONAL PASS (Bottleneck Latensi pada API Konkurensi Tinggi)** |

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

Pengujian tugas **PPL-19-05: Menguji Dashboard Penjualan** difokuskan pada evaluasi kinerja (*load testing*), keandalan sistem (*reliability*), dan waktu respons (*response time latency*) terhadap modul Dashboard & Laporan Penjualan Penjual. 

Pengujian disimulasikan menggunakan Apache JMeter dengan 2 skenario uji konkuren:
1. **Thread Group 1 (TG1 - Backend API):** Beban multi-user pada endpoint API agregasi penjualan `GET /api/admin/dashboard/sales?date_from=2026-11-28&date_to=2026-11-29` dengan eskalasi hingga 20 thread konkuren (100 sampel).
2. **Thread Group 2 (TG2 - Frontend SSR):** Beban rendering halaman antarmuka pengguna `GET /officemsga/laporan` (30 sampel).

### Ringkasan Hasil Uji:
- **Tingkat Keberhasilan (Success Rate):** **100% PASS** (130 dari 130 permintaan menghasilkan HTTP 200 OK tanpa satu pun kegagalan/timeout).
- **Performa Frontend Next.js (`/officemsga/laporan`):** **Sangat Cepat & Efisien**. Rata-rata response time berada pada **470,37 ms** (SLA < 1.000 ms terpenuhi) dengan throughput **5,35 req/detik**.
- **Performa Backend API (`/api/admin/dashboard/sales`):** Teridentifikasi **bottleneck latensi signifikan** saat konkurensi meningkat. Waktu respons melonjak dari 2,2 detik (pada beban rendah) menjadi 12,5 detik (pada 20 concurrent threads), dengan rata-rata **9.862,27 ms (~9,86 detik)**.

---

## 2. Metriks Kinerja Pengujian (*JMeter Aggregate Report*)

Berikut adalah rekapitulasi data pengujian beban yang diekstraksi secara presisi dari log `PPL-19-05-Table.jmx`:

| Sampler Label / Endpoint | Samples | Error (%) | Average (ms) | Median (ms) | 90% Line (ms) | 95% Line (ms) | 99% Line (ms) | Min (ms) | Max (ms) | Throughput | Bandwidth (KB/s) |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **TG2: Frontend Page**<br>`GET /officemsga/laporan` | 30 | 0.00% | **470.37** | 461.00 | 662.00 | 722.60 | 743.62 | 241 | 750 | **5.35/s** | 165.84 KB/s |
| **TG1: Backend Sales API**<br>`GET /api/admin/dashboard/sales` | 100 | 0.00% | **9,862.27** | 11,727.00 | 12,422.20 | 12,472.95 | 12,545.07 | 2,205 | 12,552 | **1.54/s** | 0.81 KB/s |
| **TOTAL AGGREGATE** | **130** | **0.00%** | **7,694.91** | **9,796.50** | **12,408.00** | **12,457.80** | **12,544.13** | **241** | **12,552** | **1.99/s** | 39.46 KB/s |

---

## 3. Analisis Mendalam Kinerja Sistem (QA In-Depth Analysis)

### 3.1. Kestabilan Fungsional & Ketersediaan Layanan (*Zero-Failure Reliability*)
Seluruh 130 permintaan berhasil dilayani dengan status `200 OK`. Tidak ditemukan error `500 Internal Server Error`, `502 Bad Gateway`, maupun kegagalan koneksi TCP (*zero dropped connections*). Data JSON yang dikembalikan oleh API penjualan berhasil terkirim secara utuh (536 bytes) untuk seluruh 100 sampel API.

### 3.2. Karakteristik Beban & Penurunan Kinerja API (TG1 Bottleneck)
Dari korelasi antara jumlah thread aktif (`allThreads`) dan waktu respons (`elapsed`), terlihat degradasi performa yang proporsional dengan peningkatan beban:
1. **Fase Awal (Beban Rendah, 1–9 Threads):**
   - Response time berada di kisaran **2.205 ms – 3.616 ms**.
2. **Fase Puncak (Beban Maksimal, 15–20 Threads Konkuren):**
   - Response time melonjak tajam hingga mencapai batas maksimal **12.552 ms (~12,5 detik)**, dengan nilai persentil 90% (P90) mencapai **12.422 ms**.
3. **Fase Pelepasan Beban (*Cooling Down*, 5–1 Threads):**
   - Latensi menurun kembali secara bertahap dari 8.615 ms $\rightarrow$ 6.033 ms.

### 3.3. Analisis Akar Masalah Teknis (*Root Cause Analysis*)
Berdasarkan penelusuran arsitektur backend pada `SalesDashboardController.php`:
1. **Beban Komputasi Agregasi On-The-Fly:**
   Controller mengeksekusi multi-query relasional secara bersamaan pada tabel `orders` dan `order_items` setiap kali request masuk:
   - Query 1: Filter tanggal `paid_at`, status pesanan berbayar, kalkulasi harian `COUNT(*)` dan `SUM(grand_total)` dengan `GROUP BY DATE(paid_at)`.
   - Query 2: `JOIN order_items` ke `orders` dengan `SUM(quantity)` dan `SUM(subtotal)` untuk kalkulasi Top 5 Produk Terlaris.
2. **Karakteristik Database SQLite Lokal:**
   Penggunaan SQLite pada lingkungan pengujian memiliki mekanisme penguncian (*database lock/concurrency bottleneck*) saat melayani banyak query agregasi secara konkuren, sehingga thread-thread berikutnya mengalami antrean (*queueing latency*).
3. **Ketiadaan Lapisan Caching:**
   Setiap request memproses ulang seluruh data historis penjualan tanpa adanya *response cache* atau agregasi berbasis *in-memory* (Redis/Cache).

---

## 4. Evaluasi & Temuan Pengujian (QA Findings)

| ID Temuan | Aspek | Tingkat Keparahan | Deskripsi Temuan | Dampak terhadap Pengguna |
|:---:|---|:---:|---|---|
| **F-01** | **Backend API Response Time** | **Tinggi (*Major*)** | Rata-rata response time `GET /api/admin/dashboard/sales` mencapai **9,86 detik** (P95: 12,47 detik) saat menerima 20 user konkuren. | Admin/penjual akan mengalami loading lama saat membuka atau memfilter rentang tanggal pada laporan dashboard. |
| **F-02** | **Ketiadaan Query Caching** | **Sedang (*Medium*)** | Data agregasi penjualan dihitung ulang pada setiap request tanpa implementasi caching. | Peningkatan beban CPU dan disk I/O server yang tidak perlu untuk data historis yang jarang berubah dalam rentang menit. |
| **F-03** | **Frontend UI Rendering** | **Positif (*Good*)** | Halaman Next.js `/officemsga/laporan` berkinerja sangat baik dengan rata-rata **470 ms** dan throughput 5,35 req/s. | Pengalaman navigasi pengguna di sisi antarmuka web sangat mulus dan responsif. |

---

## 5. Rekomendasi QA & Tindak Lanjut Teknis (*Optimization Plan*)

Untuk mengatasi bottleneck latensi pada API Dashboard Penjualan sebelum masuk ke lingkungan produksi berskala besar, direkomendasikan tindakan optimasi berikut:

1. **Implementasi Caching pada Dashboard API (Prioritas 1):**
   Gunakan cache Laravel (misal Redis atau file cache) pada `SalesDashboardController.php` dengan durasi TTL (*Time-To-Live*) 5–10 menit berdasarkan rentang tanggal:
   ```php
   $cacheKey = "sales_dashboard_{$dateFrom->toDateString()}_{$dateTo->toDateString()}";
   return Cache::remember($cacheKey, now()->addMinutes(10), function() { ... });
   ```
2. **Penambahan Indeks Komposit pada Database (Prioritas 2):**
   Pastikan tabel `orders` dan `order_items` memiliki indeks komposit untuk query pelaporan:
   - `orders`: `INDEX (status, paid_at)`
   - `order_items`: `INDEX (order_id, product_name)`
3. **Optimasi Arsitektur Database di Produksi:**
   Beralih dari SQLite ke RDBMS berkinerja tinggi (MySQL 8 / PostgreSQL) yang mendukung *read-concurrency* optimal dengan *connection pooling*.

---

## 6. Kesimpulan (*Final Verdict*)

Berdasarkan pengujian beban Apache JMeter pada **PPL-19-05**:
- **Integritas & Stabilitas Sistem:** **PASS (100% Sukses, 0 Error)**. Sistem Masga Print Store mampu menangani seluruh beban uji tanpa kegagalan layanan atau data korup.
- **Kelayakan Performa:** **CONDITIONAL PASS**. Modul Dashboard Penjualan dinyatakan dapat diterima secara fungsional, namun **wajib diterapkan optimasi caching** sebelum perilisan produksi guna memangkas latensi dari ~9,8 detik menjadi di bawah 1 detik (< 1.000 ms).
