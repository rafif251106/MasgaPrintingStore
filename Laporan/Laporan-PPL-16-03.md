# Laporan QA - Pengujian Auto-Cancel Pesanan (PPL-16-03)

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-16-03 |
| **Fitur** | Auto-Cancel Pesanan (Automated Order Cancellation Engine & Background Scheduler) |
| **Tanggal Pengujian** | 18 November 2026 |
| **Platform** | Masga Print Store (Client Side Next.js & Backend Laravel) |
| **URL Pengujian** | `http://localhost:3000/pesanan` dan `http://localhost:3000/pembayaran/[orderId]` |
| **Perintah CLI** | `php artisan orders:cancel-expired` |
| **Status Pengujian** | **5 / 5 Pass (100% Lulus Pengujian)** |

---

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian jaminan kualitas (*Quality Assurance*) untuk modul **Auto-Cancel Pesanan** (*Automated Order Cancellation Engine*) dengan ID tugas **PPL-16-03** pada platform e-commerce **Masga Print Store**. 

Fitur *Auto-Cancel* bertujuan menangani siklus hidup pesanan (*order lifecycle*) secara otomatis untuk mencegah pesanan terbengkalai (*abandoned checkouts*), mengembalikan kuota promo/diskon yang terkunci, serta menyelaraskan status transaksi dengan payment gateway ketika batas waktu pembayaran (default 24 jam) telah terlewati.

Pengujian memvalidasi 3 mekanisme arsitektur utama:
1. **Evaluasi Waktu Nyata (*Lazy / On-The-Fly Evaluation*):** Kemampuan antarmuka web memicu pembatalan otomatis secara instan saat pembeli mengakses rute detail pembayaran atau riwayat pesanan yang telah kedaluwarsa (`expires_at <= now()`).
2. **Uji Batas Keamanan (*Boundary / Negative Test*):** Menjamin bahwa pesanan aktif yang batas waktunya belum terlampaui (`expires_at > now()`) tetap terlindungi secara aman dan tidak dibatalkan secara prematur oleh sistem.
3. **Pekerja Latar Belakang Terjadwal (*Scheduled Background Worker via CLI*):** Efektivitas perintah konsol `php artisan orders:cancel-expired` dalam memindai antrean basis data secara berkala, membatalkan pesanan kedaluwarsa secara atomik, memperbarui status pembayaran ke `expired`, serta mencatat jejak audit resmi (`cancelled_by: sistem`).

Berdasarkan 7 bukti visual (B01–B07) dan audit basis data lokal, seluruh skenario pengujian dinyatakan **100% Pass** dan sistem terbukti bekerja secara andal dan konsisten.

---

## 2. Tabel Hasil Pengujian (Test Results)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Bukti |
|:---:|---|---|---|:---:|:---:|
| **TC-01** | Pembatalan Otomatis Real-Time via Antarmuka Web (*Lazy Evaluation*) | Pesanan kedaluwarsa (`expires_at <= now()`) otomatis dibatalkan sistem saat diakses pembeli pada halaman pembayaran tanpa perlu campur tangan manual. | Saat halaman `/pembayaran/[orderId]` dibuka, pesanan `ORD-20261118-U8T01` otomatis terdeteksi kedaluwarsa. Sistem langsung merespons dengan status pembatalan dan menampilkan banner merah *"Pembayaran Gagal / Dibatalkan"* beserta tombol *"Belanja Lagi"*. | **Pass** | [B01](../docs/PPL-16-03/B01.png) |
| **TC-02** | Pembersihan Otomatis Tab "Belum Bayar" Pasca Auto-Cancel | Pesanan yang telah kedaluwarsa otomatis disingkirkan dari daftar antrean tab *Belum Bayar* pada riwayat pesanan. | Membuka tab *Belum Bayar* pada halaman `/pesanan` menyajikan tampilan *"Pesanan Tidak Ditemukan"*. Pesanan yang kedaluwarsa secara otomatis berpindah ke tab *Dibatalkan*. | **Pass** | [B02](../docs/PPL-16-03/B02.png) |
| **TC-03** | Pembuatan Pesanan Baru Metode Virtual Account (BCA VA) | Pembeli berhasil melakukan checkout pesanan dengan opsi Transfer Virtual Account BCA dan sistem menginisialisasi timer batas waktu pembayaran 24 jam. | Pesanan baru `ORD-20261118-6JSN47` (Total Rp 48.100) sukses terbit melalui modal konfirmasi dengan instruksi nomor VA dan penetapan batas waktu 24 jam. | **Pass** | [B03](../docs/PPL-16-03/B03.png) |
| **TC-04** | Uji Batas (*Boundary Test*): Proteksi Pesanan Aktif dari Pembatalan Prematur | Pesanan yang batas pembayarannya masih berlaku (`expires_at > now()`) tidak boleh dibatalkan oleh perintah pemindai auto-cancel. | Pesanan `ORD-20261118-6JSN47` tampil aktif di tab *Belum Bayar (1)* dan halaman detail menyajikan countdown aktif (*23 Jam : 59 Menit : 03 Detik*). Saat `orders:cancel-expired` dijalankan, output terminal melaporkan `total_cancelled: 0` (pesanan aktif aman 100%). | **Pass** | [B04](../docs/PPL-16-03/B04.png), [B05](../docs/PPL-16-03/B05.png) |
| **TC-05** | Eksekusi Auto-Cancel Terjadwal via Artisan CLI (`orders:cancel-expired`) | Perintah background CLI memindai pesanan yang telah melewati masa tenggang dan mengubah status pesanan ke `batal` serta pembayaran ke `expired`. | Setelah pesanan melewati batas waktu kedaluwarsa, eksekusi `php artisan orders:cancel-expired` berhasil membatalkan `ORD-20261118-6JSN47`. Tab *Belum Bayar* menjadi bersih/kosong dan halaman detail pembayaran memperbarui status menjadi dibatalkan. | **Pass** | [B06](../docs/PPL-16-03/B06.png), [B07](../docs/PPL-16-03/B07.png) |

---

## 3. Bukti Pengujian (Screenshots)

### B01 - Status Pembayaran Gagal / Dibatalkan Otomatis via Lazy Evaluation
![B01](../docs/PPL-16-03/B01.png)
> **Catatan QA:** Fitur *Lazy Evaluation* bekerja sangat responsif. Ketika pesanan `ORD-20261118-U8T01` yang telah kedaluwarsa dibuka, sistem langsung mengalihkan antarmuka ke tampilan pembatalan otomatis dengan banner merah *"Pembayaran Gagal / Dibatalkan: Pesanan ini telah dibatalkan atau waktu pembayaran telah habis."*

### B02 - Pembersihan Antrean Tab "Belum Bayar" Pasca Pembatalan
![B02](../docs/PPL-16-03/B02.png)
> **Catatan QA:** Setelah pesanan kedaluwarsa otomatis dibatalkan, antrean tab *Belum Bayar* bersih seketika dan menampilkan *"Pesanan Tidak Ditemukan"*, mencegah pembeli mencoba membayar pesanan yang sudah tidak berlaku.

### B03 - Modal Konfirmasi Pesanan Baru via Transfer BCA Virtual Account
![B03](../docs/PPL-16-03/B03.png)
> **Catatan QA:** Pengujian dilanjutkan dengan membuat pesanan baru `ORD-20261118-6JSN47` menggunakan metode Transfer Virtual Account BCA seharga Rp 48.100 dengan batas pembayaran 24 jam.

### B04 - Tampilan Tab "Belum Bayar (1)" untuk Pesanan Aktif
![B04](../docs/PPL-16-03/B04.png)
> **Catatan QA:** Pesanan baru berhasil masuk antrean aktif pada tab *Belum Bayar (1)* lengkap dengan nomor order, tanggal transaksi, detail produk stiker transparan, serta tombol aksi pembayaran.

### B05 - Halaman Detail Pembayaran BCA VA & Countdown Timer Aktif (Boundary Test)
![B05](../docs/PPL-16-03/B05.png)
> **Catatan QA:** Verifikasi batas keamanan (*boundary test*). Batas waktu pembayaran berjalan normal dengan sisa *23 Jam : 59 Menit : 03 Detik*. Pemanggilan `php artisan orders:cancel-expired` pada tahapan ini membuktikan bahwa pesanan aktif tidak dibatalkan.

### B06 - Tab "Belum Bayar" Bersih Pasca Eksekusi `orders:cancel-expired`
![B06](../docs/PPL-16-03/B06.png)
> **Catatan QA:** Setelah pesanan disimulasikan melewati batas kedaluwarsa dan perintah konsol `php artisan orders:cancel-expired` dijalankan, antrean tab *Belum Bayar* seketika kembali bersih (*"Pesanan Tidak Ditemukan"*).

### B07 - Detail Pembayaran Memperbarui Status Transaksi Menjadi Dibatalkan
![B07](../docs/PPL-16-03/B07.png)
> **Catatan QA:** Halaman detail pembayaran `ORD-20261118-6JSN47` secara instan merefleksikan perubahan status dari database menjadi *"Pembayaran Gagal / Dibatalkan"*, dan formulir pembayaran dikunci secara permanen.

---

## 4. Verifikasi Integritas Basis Data & Log Audit

Selain verifikasi antarmuka pengguna, pengujian memvalidasi keakuratan data secara langsung pada basis data backend (`ppl0105_qa.sqlite`):

### 1. Data Entitas Pesanan (`orders`)
```json
{
  "order_number": "ORD-20261118-6JSN47",
  "status": "batal",
  "cancelled_by": "sistem",
  "cancelled_at": "2026-11-18 04:10:32"
}
```
* Status pesanan berubah secara definitif menjadi `batal`.
* Kolom `cancelled_by` tervalidasi berisi nilai `'sistem'` (bukan `'pembeli'` atau `'penjual'`), membuktikan bahwa pembatalan dipicu oleh mesin otomasi backend.

### 2. Data Entitas Pembayaran (`payments`)
```json
{
  "order_id": 103,
  "payment_method": "bank_transfer",
  "status": "expired"
}
```
* Status entitas pembayaran terkait berhasil diperbarui dari `pending` menjadi `expired`, menutup kemungkinan pembayaran ganda atau inkonsistensi rekonsiliasi.

### 3. Catatan Riwayat Status (`order_status_logs`)
| Order ID | Old Status | New Status | Changed By Type | Note |
|:---:|:---:|:---:|:---:|---|
| **103** | `belum_bayar` | `batal` | `sistem` | *Pesanan dibatalkan otomatis oleh sistem karena melewati batas waktu pembayaran.* |

---

## 5. Kesimpulan & Rekomendasi

1. **Efektivitas Mesin Auto-Cancel (Siap Produksi):**  
   Modul *Auto-Cancel Pesanan* (PPL-16-03) telah teruji 100% berhasil dan stabil. Baik mekanisme evaluasi instan pada antarmuka pengguna (*Lazy Evaluation*) maupun eksekusi pemindaian berkala (*Console Scheduler*) mampu mengidentifikasi dan membatalkan pesanan kedaluwarsa secara presisi.
2. **Keamanan Transaksi & Perlindungan Pesanan Aktif:**  
   Pengujian batas (*Boundary Test*) membuktikan bahwa pesanan yang masih berada dalam periode tenggang 24 jam tidak terganggu sama sekali oleh rutinitas pemindaian sistem.
3. **Rekomendasi Lingkungan Produksi (Deployment Cron):**  
   Pada server produksi, pastikan scheduler Laravel telah didaftarkan ke sistem *cron job* server (`* * * * * cd /path-to-project && php artisan schedule:run >> /dev/null 2>&1`) agar perintah `orders:cancel-expired` berjalan secara otomatis setiap menit.
