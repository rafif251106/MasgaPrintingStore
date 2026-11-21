# Laporan QA Pengujian Notifikasi Pesanan Masuk

| Informasi | Detail |
|---|---|
| **ID tugas** | PPL-15-03 · Issue #131 |
| **User story** | PPL-15A · Penjual menerima notifikasi otomatis saat pesanan berpindah ke status **Dikemas**. [Kriteria Scrum](../DOKUMENTASI_SCRUM.md#user-story-penjual) |
| **Tanggal pengujian** | 21 November 2026 |
| **Lingkungan** | Masga Printing Store · Next.js, Laravel, dan SQLite QA lokal · commit `d593fc2` |
| **Halaman uji** | `http://localhost:3000` · Penjual `/officemsga` dan `/officemsga/pesanan` · Pembeli `/pembayaran/108` |
| **Pesanan uji** | `ORD-20261121-CZ4K48` · QRIS · Rp60.100 |
| **Hasil pengujian** | **7 Pass, 1 Fail** · **5 tes backend pendukung lulus** |

## 1. Ringkasan Pengujian

Panel penjual menampilkan notifikasi pesanan masuk secara otomatis setelah pembayaran dikonfirmasi. Satu konfirmasi menghasilkan **dua notifikasi untuk nomor pesanan yang sama** pada akun penjual. Duplikasi ini membuat pemeriksaan jumlah notifikasi gagal.

Pembeli melakukan checkout. Handler pembayaran Laravel di lingkungan lokal memproses simulasi respons `settlement` Midtrans. Penjual memeriksa panel **Notifikasi Pesanan**, menandai seluruh entri sebagai dibaca, dan memindahkan pesanan ke **Dikemas**.

## 2. Hasil Pengujian

| ID | Skenario | Hasil yang diharapkan | Hasil aktual | Status | Bukti |
|---|---|---|---|---|---|
| TC-01 | Buka panel pada kondisi awal | Panel menampilkan pesan kosong dengan jumlah belum dibaca 0. | Tampil pesan **Belum ada notifikasi pesanan masuk**. Badge merah tidak tampil. | **Pass** | [B01](../docs/PPL-15-03/B01.png) |
| TC-02 | Buat pesanan dan berhenti sebelum membayar | Kartu masuk ke tab **Belum Bayar** dan jumlah notifikasi untuk pesanan itu tetap 0. | Checkout berhasil. Kartu tampil sebagai **Belum Bayar** dan pemeriksaan database sebelum simulasi menemukan 0 notifikasi penjual untuk nomor tersebut. | **Pass** | [B02](../docs/PPL-15-03/B02.png), [B03](../docs/PPL-15-03/B03.png), [verifikasi backend](#4-verifikasi-backend) |
| TC-03 | Konfirmasi pembayaran uji | Pembeli melihat **Pembayaran Diterima**. Penjual melihat pesanan **Dibayar** pada tab **Perlu Diproses**. | Kedua halaman menampilkan status yang diharapkan untuk nomor pesanan yang sama. | **Pass** | [B05](../docs/PPL-15-03/B05.png), [B07](../docs/PPL-15-03/B07.png) |
| TC-04 | Periksa notifikasi otomatis setelah pembayaran terverifikasi | Panel penjual menampilkan notifikasi secara otomatis ketika pembayaran pesanan dikonfirmasi. | Notifikasi untuk nomor pesanan uji muncul saat pesanan menjadi **Dibayar** pada 09.52.55 WIB. Penjual memindahkan pesanan ke **Dikemas** pada 09.56.57 WIB. | **Pass** | [B04](../docs/PPL-15-03/B04.png), [B07](../docs/PPL-15-03/B07.png), [log status](#4-verifikasi-backend) |
| TC-05 | Hitung notifikasi per pesanan | Satu pesanan menghasilkan satu entri per akun penjual dan badge bertambah satu. | Nomor `ORD-20261121-CZ4K48` tampil dua kali dengan isi dan waktu yang sama. Badge naik dari 0 ke 2. | **Fail** | [B01](../docs/PPL-15-03/B01.png), [B04](../docs/PPL-15-03/B04.png) |
| TC-06 | Ubah status dengan **Mulai Dikemas** | Aplikasi mengonfirmasi pembaruan dan kartu berpindah ke tab **Dikemas**. | Banner mengonfirmasi pembaruan, lalu kartu untuk nomor yang sama muncul dengan status **Dikemas**. | **Pass** | [B07](../docs/PPL-15-03/B07.png), [B08](../docs/PPL-15-03/B08.png), [B09](../docs/PPL-15-03/B09.png) |
| TC-07 | Pilih **Tandai semua dibaca** | Semua entri menjadi terbaca dan badge hilang saat jumlah belum dibaca mencapai 0. | Kedua entri bercentang hijau, badge hilang, dan tombol **Tandai semua dibaca** tampak nonaktif. | **Pass** | [B04](../docs/PPL-15-03/B04.png), [B06](../docs/PPL-15-03/B06.png) |
| TC-08 | Klik notifikasi dari **Ringkasan Toko** | Penjual diarahkan ke halaman **Pesanan Masuk**. | Catatan penguji menyatakan klik item mengarahkan ke **Pesanan Masuk**. B10 memperlihatkan halaman asal. | **Pass** | [B10](../docs/PPL-15-03/B10.png) dan catatan penguji |

## 3. Bukti Pengujian

### B01 Panel notifikasi kosong

![B01 Panel awal tanpa notifikasi](../docs/PPL-15-03/B01.png)

### B02 Pesanan berhasil dibuat

![B02 Nomor pesanan uji dan total tagihan Rp60.100](../docs/PPL-15-03/B02.png)

### B03 Pesanan masuk ke tab Belum Bayar

![B03 Kartu pesanan uji pada tab Belum Bayar](../docs/PPL-15-03/B03.png)

### B04 Dua notifikasi untuk satu pesanan

![B04 Dua entri belum dibaca dengan nomor pesanan yang sama dan badge 2](../docs/PPL-15-03/B04.png)

### B05 Pembayaran diterima di akun pembeli

![B05 Konfirmasi pembayaran untuk pesanan uji](../docs/PPL-15-03/B05.png)

### B06 Kedua entri ditandai dibaca

![B06 Dua centang hijau pada panel setelah penandaan massal](../docs/PPL-15-03/B06.png)

### B07 Pesanan Dibayar pada tab Perlu Diproses

![B07 Kartu berstatus Dibayar dengan tindakan Mulai Dikemas](../docs/PPL-15-03/B07.png)

### B08 Konfirmasi perubahan status

![B08 Banner sukses pembaruan pesanan menjadi Dikemas](../docs/PPL-15-03/B08.png)

### B09 Pesanan muncul pada tab Dikemas

![B09 Nomor pesanan yang sama dengan status Dikemas](../docs/PPL-15-03/B09.png)

### B10 Notifikasi dibuka dari Ringkasan Toko

![B10 Ringkasan Toko aktif dan dua notifikasi sudah dibaca](../docs/PPL-15-03/B10.png)

## 4. Verifikasi Backend

| Waktu (WIB) | Peristiwa pada pesanan uji | Hasil pemeriksaan |
|---|---|---|
| 09.48.00 | Checkout membuat pesanan `belum_bayar`. | Sebelum simulasi, pembayaran berstatus `pending` dan jumlah notifikasi penjual untuk pesanan itu 0. |
| 09.52.55 | Respons pembayaran uji mengubah status pesanan dan pembayaran menjadi `paid`. | Dua baris notifikasi bertipe `new_order` dengan kanal `in_app` tersimpan untuk masing-masing dari dua akun penjual QA. |
| 09.56.57 | Aksi penjual mengubah pesanan dari `paid` ke `dikemas`. | Pemeriksaan sesudahnya menemukan dua entri yang dibuat pada 09.52.55 WIB. Pada akun yang diuji, keduanya tersimpan dengan `is_read = true` dan hitungan belum dibaca kembali ke 0. |

Handler pembayaran menjalankan `sendPaymentConfirmed()` dua kali untuk perubahan status yang sama. Setiap pemanggilan membuat satu entri baru per penjual. Saat penjual mengubah status ke **Dikemas**, handler status menjalankan layanan pembaruan pesanan untuk pembeli. [Handler pembayaran](../be-masga/app/Http/Controllers/PaymentController.php#L152-L188) · [Layanan notifikasi](../be-masga/app/Services/OrderNotificationService.php#L130-L161) · [Pembaruan status admin](../be-masga/app/Http/Controllers/Admin/OrderController.php#L119-L182)

Tes pendukung di SQLite in-memory lulus **5 tes dengan 29 asersi**. Cakupannya meliputi konfirmasi dan rekonsiliasi pembayaran, pembuatan notifikasi penjual, daftar dan penandaan satu notifikasi, serta penolakan akses API untuk pembeli. Perintah dijalankan dari direktori `be-masga`.

```powershell
php vendor/bin/phpunit -c phpunit.sqlite.xml --do-not-cache-result --filter 'test_payment_confirmation_creates_incoming_order_notification_for_seller|test_seller_can_list_and_mark_incoming_order_notifications_read|test_buyer_cannot_access_incoming_order_notifications_api|test_midtrans_notification_settlement_updates_order_to_paid|test_status_poll_reconciles_paid_transaction_from_midtrans'
```

## 5. Kesimpulan

Notifikasi otomatis dan fitur **Tandai semua dibaca** berfungsi pada skenario uji. Temuan yang perlu diperbaiki adalah duplikasi. Uji ulang TC-05 perlu memastikan bahwa satu konfirmasi menghasilkan tepat satu notifikasi per pesanan per akun penjual.
