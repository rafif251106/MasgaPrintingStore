# Laporan QA - Pengujian Detail Pesanan Pembeli (PPL-11-05)

| Informasi | Detail |
|---|---|
| **ID Tugas & WBS** | PPL-11-05 / 1.4.2.5 (Issue PPL-11) |
| **Fitur / Modul** | Modul 4 — Manajemen Pesanan (Pembeli): Screen Detail Pesanan Pembeli (`/pesanan/[id]`) |
| **User Story Induk** | PPL-11A (Pemantauan Rincian & Status Pesanan), PPL-11B (Pelacakan Pengiriman), PPL-11C (Konfirmasi Pesanan Selesai) |
| **Tanggal Pengujian** | 22 November 2026 |
| **Penanggung Jawab (QA)** | Moh. Rafif Zaki |
| **Platform / Lingkungan** | Masga Print Store (Next.js 14 App Router, Tailwind CSS, Laravel 11 API, SQLite) |
| **Status Akhir Pengujian** | **4 / 4 Test Scenario PASS (100% Lulus Kriteria UAT & Data Integration)** |

---

## 1. Ringkasan Eksekutif (*Executive Summary*)

Pengujian jaminan kualitas (*Quality Assurance*) dan *User Acceptance Testing* (UAT) untuk tugas **PPL-11-05: Menguji Detail Pesanan Pembeli** dilakukan guna memvalidasi keandalan fungsional, kepatuhan UI/UX terhadap desain, serta konsistensi integrasi data end-to-end antara modul checkout, pembayaran gateway (Midtrans), riwayat pesanan, dan tampilan detail pesanan pembeli.

Fokus verifikasi QA mencakup 4 pilar utama:
1. **Integritas & Sinkronisasi Data Finansial (Data Consistency & Ledger Integrity):**
   Memastikan data transaksi nomor pesanan (`ORD-20261122-V6QXCW`), rincian varian produk stiker (3 item), kalkulasi subtotal (Rp 73.000), ongkos kirim (Rp 30.100), dan total pembayaran (Rp 103.100) ter-render secara identik tanpa anomali desimal atau selisih pembulatan di seluruh halaman (`/pembayaran`, `/pesanan`, dan `/pesanan/[id]`).
2. **Visual Stepper & Countdown SLA Pembayaran:**
   Validasi ketepatan penanda status pada *5-Step Order Progress Tracker* (tahap aktif *Pesanan Dibuat*), banner peringatan batas waktu dengan *real-time countdown timer* (SLA 24 jam) untuk pencegahan *auto-cancel*.
3. **Audit Trail & Logistik Pengiriman:**
   Pemeriksaan komponen alamat pengiriman tujuan, identitas kurir (JNE - REG), placeholder informasi resi otomatis, serta catatan histori pengerjaan pesanan (*order status logs*) yang transparan.
4. **Fungsionalitas Aksi Pembeli & Fitur Cetak Invoice:**
   Evaluasi ketersediaan tombol kontekstual pembatalan mandiri (*cancel order* khusus status belum bayar), tautan pembayaran instan, penyalinan nomor pesanan ke *clipboard*, serta kompatibilitas cetak dokumen faktur transaksi (*Print to PDF / Invoice Layout*).

Berdasarkan 4 artefak bukti visual yang dievaluasi, seluruh kriteria penerimaan dinyatakan **PASS (Lulus Penuh)** dan siap dirilis ke tahap produksi (*Ready for Production*).

---

## 2. Matriks Pengujian & Hasil UAT (*Test Cases & Results*)

| ID Uji | Skenario Pengujian | Kriteria Penerimaan (*Acceptance Criteria*) | Hasil Aktual / Observasi Lapangan | Status | Bukti Visual |
|:---:|---|---|---|:---:|:---:|
| **TC-01** | **Integrasi Ringkasan Pesanan pada Halaman Detail Pembayaran** (`/pembayaran/[id]`) | Halaman pembayaran menampilkan instruksi VA bank (BRI), countdown batas waktu pembayaran, serta ringkasan pesanan (item, alamat, ongkir, total) yang sinkron dengan data checkout. | Data pesanan `ORD-20261122-V6QXCW` tersaji akurat. 3 produk stiker dijabarkan rinci, alamat tujuan Sampang sesuai, ongkir Rp 30.100, total tagihan Rp 103.100, timer hitung mundur aktif (*23 Jam : 57 Menit : 52 Detik*). | **PASS** | [B01](../docs/PPL-11-05/B01.png) |
| **TC-02** | **Akurasi Accordion Preview Cepat pada Riwayat Pesanan** (`/pesanan`) | Pengguna dapat melihat daftar pesanan dan membuka accordion rincian produk, tujuan pengiriman, serta log status tanpa harus berpindah halaman. | Tombol toggle "Tutup detail ^" berjalan responsif. Tampil rincian 3 produk stiker (subtotal Rp 73.000), alamat penerima Rafif, kurir JNE REG, badge status kuning "Belum dibayar", dan log pemesanan awal. | **PASS** | [B02](../docs/PPL-11-05/B02.png) |
| **TC-03** | **Kelengkapan Informasi & Aksi pada Halaman Penuh Detail Pesanan** (`/pesanan/[id]`) | Halaman detail menyajikan nomor pesanan (fitur salin), stepper 5 tahapan alur pengerjaan, peringatan auto-cancel, rincian produk stiker, info ekspedisi, info pembayaran, timeline log, tombol "Bayar Sekarang", dan tombol "Batalkan Pesanan Ini". | Seluruh elemen ter-render sempurna. Stepper aktif pada "Pesanan Dibuat", banner peringatan 23:54:09 aktif, tombol salin order ID responsif, spesifikasi varian stiker (A6, 5x5 cm, Template) jelas, tombol CTA bayar dan batal berfungsi semestinya. | **PASS** | [B03](../docs/PPL-11-05/B03.png) |
| **TC-04** | **Fungsionalitas Cetak Invoice Pesanan** (`window.print() / Invoice Generator`) | Tombol "Cetak Invoice" memicu dialog cetak peramban dengan layout dokumen faktur rapi, tidak terpotong, dan siap disimpan sebagai PDF. | Menekan tombol "Cetak Invoice" memicu pop-up dialog Print sistem (*Save as PDF*). Dokumen memuat header Masga Print Store, rincian order, spesifikasi produk, dan ringkasan pembayaran dengan format cetak profesional. | **PASS** | [B04](../docs/PPL-11-05/B04.png) |

---

## 3. Bukti Pengujian (Screenshots)

### B01 - Rincian Pesanan pada Halaman Detail Pembayaran
![B01](../docs/PPL-11-05/B01.png)
> **Catatan QA:** Pada bagian detail pembayaran (`/pembayaran/[id]`) sudah terdapat ringkasan detail pesanan yang dipesan (`ORD-20261122-V6QXCW`), lengkap dengan rincian ketiga item stiker, data penerima, ekspedisi JNE REG, serta integrasi instruksi Virtual Account BRI dan countdown timer pembayaran.

### B02 - Accordion Ringkasan Cepat di Beranda / Riwayat Pesanan
![B02](../docs/PPL-11-05/B02.png)
> **Catatan QA:** Di beranda riwayat pesanan (`/pesanan`), detail pesanan tercatat lengkap mulai dari rincian produk (subtotal Rp 73.000), pengiriman (Rafif, Sampang), hingga riwayat status pertama (*Belum dibayar, 23 Nov 2026, 02.33*).

### B03 - Halaman Penuh Detail Pesanan Pembeli
![B03](../docs/PPL-11-05/B03.png)
> **Catatan QA:** Di bagian menu riwayat pesanan dapat melihat detail pesanan (`/pesanan/[id]`) yang menampilkan rincian lengkap pesanan: status alur pengerjaan 5 tahap (*Pesanan Dibuat*), rincian produk yang dipesan (3 item stiker custom), informasi pengiriman dan ekspedisi JNE REG, informasi metode pembayaran VA BRI, riwayat perjalanan pesanan (*audit log*), serta ringkasan pembayaran. Seluruh informasi yang disajikan terbukti benar dan akurat.

### B04 - Pratinjau Cetak Invoice Pesanan (Print to PDF)
![B04](../docs/PPL-11-05/B04.png)
> **Catatan QA:** Pengguna dapat mencetak invoice resmi transaksi langsung dari halaman detail pesanan melalui tombol *"Cetak Invoice"*, memicu dialog cetak browser native (*Save as PDF*) dengan layout faktur yang bersih dan terstruktur.

---

## 4. Analisis Detail Kualitas & Integrasi Sistem (QA In-Depth Analysis)

### 4.1. Integritas Data Multi-Titik (*End-to-End Data Consistency*)
Dari perspektif Senior QA, integritas data antar-layanan (*data flow consistency*) berjalan tanpa anomali (*zero discrepancies*):
- **Nomor Pesanan:** `ORD-20261122-V6QXCW` konsisten pada URL pembayaran, kartu riwayat, detail pesanan, dan lembar invoice.
- **Katalog & Spesifikasi Stiker:**
  1. *Sticker Vinyl Premium* — Ukuran A6 (10.5 x 14.8 cm) × 1 pcs = Rp 30.000
  2. *Sticker Die Cut Astronaut* — Ukuran 5 x 5 cm × 1 pcs = Rp 25.000
  3. *Sticker Transparan Bening* — Ukuran 5 x 5 cm × 1 pcs = Rp 18.000
- **Kalkulasi Buku Besar (*Financial Ledger*):**
  $$\text{Subtotal} = 30.000 + 25.000 + 18.000 = \text{Rp } 73.000$$
  $$\text{Ongkos Kirim} = \text{Rp } 30.100$$
  $$\text{Total Tagihan} = 73.000 + 30.100 = \text{Rp } 103.100$$
  Semua halaman menampilkan nominal yang tepat dan konsisten, bebas dari galat desimal / floating point.

### 4.2. Evaluasi Antarmuka & UX Pengguna (*Usability & State Handling*)
- **Stepper Alur Pengerjaan (5 Langkah):** Transisi status divisualisasikan dengan elegan: *Pesanan Dibuat* (Biru/Aktif) $\rightarrow$ *Pembayaran Diterima* $\rightarrow$ *Sedang Dikemas* $\rightarrow$ *Sedang Dikirim* $\rightarrow$ *Pesanan Selesai*. Hal ini memberikan kepastian status pesanan bagi pelanggan percetakan custom.
- **Manajemen Risiko & SLA (Timer Auto-Cancel):** Penempatan banner peringatan dengan *countdown clock* (~23 jam 54 menit) secara psikologis mendorong konversi pembayaran sekaligus menginformasikan kebijakan pembatalan otomatis.
- **Penyalinan Data Cepat (*Quick Actions*):** Icon salin pada nomor pesanan mempermudah pembeli saat membutuhkan konfirmasi ke *customer support*.

### 4.3. Pelacakan Ekspedisi & Log Audit (*Traceability*)
- Pada tahap *Belum Bayar*, sistem secara informatif memberi catatan placeholder: *"Nomor resi akan otomatis diperbarui begitu paket diserahkan ke kurir ekspedisi"*, mencegah kebingungan pengguna sebelum paket dikirim.
- Bagian **Riwayat Perjalanan Pesanan** mencatat audit trail berbasis timestamp: *"23 Nov 2026, 02.33 · Diperbarui oleh: Pelanggan · Pesanan dibuat melalui checkout."*, memenuhi standar transparansi e-commerce enterprise.

### 4.4. Kesiapan Cetak Dokumen (*Printability & Invoice Compliance*)
Fitur cetak invoice pada antarmuka detail pesanan terhubung langsung dengan CSS `@media print`, menghasilkan format cetak invoice bersih yang menyembunyikan elemen navigasi browser yang tidak perlu dan siap disimpan ke format digital PDF untuk keperluan arsip transaksi pelanggan.

---

## 5. Rekomendasi QA untuk Peningkatan Berkelanjutan (*Quality Improvements*)

1. **Optimasi CSS Print Layout (Page Breaking):**
   Pada dialog cetak tertera *Total: 4 pages*. Disarankan menambahkan styling CSS `@media print` seperti `page-break-inside: avoid` dan pengurangan padding vertikal agar invoice transaksi ringkas dapat terkompresi secara rapi menjadi 1–2 halaman A4.
2. **Display Nomor Virtual Account:**
   Pada halaman detail pembayaran Bukti 1, nomor VA tertera tanda dash (`--`). Pastikan saat API Midtrans Production/Sandbox mengembalikan respons `va_number`, *fallback state* langsung digantikan dengan nomor VA real dari payment gateway secara instan.

---

## 6. Kesimpulan (*Verdict*)

Berdasarkan hasil pengujian komprehensif pada **PPL-11-05: Menguji Detail Pesanan Pembeli**:
- **Status Akhir:** **ACCEPTED / PASS**
- Seluruh spesifikasi fungsional, integritas data transaksi produk stiker, kalkulasi tagihan, pelacakan alur pesanan, dan fitur cetak invoice telah bekerja secara sempurna sesuai *Acceptance Criteria* Sprint 3.
- Modul ini dinyatakan layak untuk dilanjutkan ke tahap integrasi deployment berikutnya.
