# Laporan QA - Pengujian Notifikasi Email Pesanan (PPL-12-03)

| Informasi | Detail |
|---|---|
| **ID Tugas** | PPL-12-03 |
| **Fitur** | Notifikasi Email Pesanan & Integrasi Basis Data (Order Email Notification System) |
| **User Story Induk** | PPL-12A (*Sebagai pembeli, saya ingin menerima notifikasi email setiap status pesanan saya berubah*) |
| **Tanggal Pengujian** | 19 November 2026 |
| **Platform** | Masga Print Store (Next.js Frontend, Laravel Backend API, & Gmail SMTP Service) |
| **URL Pengujian** | `http://localhost:3000/pesanan` dan `http://localhost:3000/pembayaran/[orderId]` |
| **Perintah Pengujian** | `php artisan test --filter=OrderEmailNotificationTest`<br>`php artisan test --filter=OrderEmailNotificationDatabaseIntegrationTest` |
| **Status Pengujian** | **37 / 37 Pass (100% Lulus Pengujian — 32 Automated Tests + 5 E2E Real Mail Verification)** |

---

## 1. Ringkasan Eksekutif

Laporan ini mendokumentasikan hasil pengujian jaminan kualitas (*Quality Assurance*) untuk modul **Sistem Notifikasi Email Pesanan** dengan ID tugas **PPL-12-03** pada platform e-commerce **Masga Print Store**.

Fitur notifikasi email bertujuan memberikan pembaruan transaksional secara *real-time* kepada pembeli dan pengelola toko (admin) tanpa mengharuskan pengguna membuka antarmuka aplikasi secara terus-menerus. Notifikasi dikirimkan pada setiap tonggak penting siklus pesanan (*order lifecycle*), meliputi pembuatan pesanan baru, verifikasi pembayaran lunas, pembatalan pesanan (mandiri pembeli / admin / sistem), serta pembaruan progres pengerjaan percetakan.

Pengujian memvalidasi 5 pilar arsitektur utama:
1. **Pengujian Otomatis Fitur & Basis Data (*Automated Testing Suite*):** Eksekusi 32 unit pengujian otomatis (122 assertions) yang mencakup relasi model, atomisitas transaksi, query scope, dan mock dispatching mailable.
2. **Pemicu Pengiriman Email Nyata (*End-to-End Real Mail Triggers via Gmail SMTP*):** Pengujian pengiriman email nyata yang berhasil mendarat langsung ke kotak masuk Google Mail (`kakabarisan34@gmail.com`).
3. **Pemberitahuan Pesanan Masuk Admin Toko (*Office MSGA Internal Notification*):** Verifikasi bahwa setiap transaksi baru memicu notifikasi terpisah berformat khusus untuk operasional toko percetakan Masga.
4. **Pembatalan Pesanan dengan Alasan Dinamis (*Custom Cancellation Reason*):** Verifikasi email pembatalan berlatar merah yang menangkap secara presisi alasan pembatalan yang diinput langsung oleh pengguna pada modal antarmuka web (misalnya alasan: *"gajadi"*).
5. **Konfirmasi Pembayaran Lunas (*Payment Confirmation Notification*):** Pengiriman notifikasi email berdesain hijau dengan badge semantik `LUNAS / TERBAYAR` saat pesanan berhasil diverifikasi.

Berdasarkan 32 pengujian automated test dan 10 bukti visual (B01–B10) pengiriman nyata ke kotak masuk Gmail, seluruh skenario pengujian dinyatakan **100% Lulus (Pass)**.

---

## 2. Tabel Hasil Pengujian (Test Results Matrix)

### Bagian A: Pengujian Fungsional Notifikasi Email (`OrderEmailNotificationTest`)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Bukti |
|:---:|---|---|---|:---:|:---:|
| **TC-01** | Pengiriman Notifikasi & Email Pesanan Baru Dibuat | Record notifikasi tersimpan di DB untuk pembeli & admin; `OrderCreatedMail` terkirim ke pembeli dan `AdminNewOrderMail` terkirim ke admin. | Notifikasi `new_order` terbuat di tabel `notifications`; Mailable `OrderCreatedMail` dan `AdminNewOrderMail` sukses di-dispatch. | **Pass** | [B02](../docs/PPL-12-03/B02.png) |
| **TC-02** | Pengiriman Notifikasi & Email Pembayaran Dikonfirmasi | Record notifikasi berstatus lunas tersimpan; `PaymentConfirmedMail` terkirim ke email pembeli. | Notifikasi `order_status` tersimpan di DB; Mailable `PaymentConfirmedMail` sukses di-dispatch ke email pembeli. | **Pass** | [B08](../docs/PPL-12-03/B08.png) |
| **TC-03** | Pengiriman Notifikasi & Email Pesanan Dibatalkan | Record notifikasi pembatalan tersimpan di DB; `OrderCancelledMail` terkirim ke pembeli beserta alasan. | Notifikasi `order_status` tersimpan; Mailable `OrderCancelledMail` terkirim memuat alasan pembatalan. | **Pass** | [B05](../docs/PPL-12-03/B05.png) |
| **TC-04** | Pengambilan Daftar Notifikasi & Hitung Unread Pembeli | Pembeli dapat mengambil riwayat notifikasi dengan pagination dan mengetahui jumlah notifikasi belum dibaca. | `GET /api/notifications` mengembalikan daftar notifikasi; `GET /api/notifications/unread-count` menghitung total belum dibaca secara akurat. | **Pass** | Unit Test |
| **TC-05** | Tandai Satu Notifikasi Telah Dibaca (*Mark As Read*) | Pembeli dapat memperbarui status `is_read` dari `false` menjadi `true` pada 1 notifikasi tertentu. | `PATCH /api/notifications/{id}/read` berhasil; nilai kolom `is_read` berubah menjadi `true`. | **Pass** | Unit Test |
| **TC-06** | Tandai Seluruh Notifikasi Telah Dibaca (*Mark All As Read*) | Pembeli dapat menandai seluruh notifikasi miliknya sekaligus. | `PATCH /api/notifications/read-all` mengembalikan status sukses; sisa notifikasi unread menjadi 0. | **Pass** | Unit Test |
| **TC-07** | Monitoring Riwayat & Statistik Notifikasi oleh Admin | Admin dapat melihat seluruh daftar notifikasi sistem dan rekapitulasi status pengiriman email. | `GET /api/admin/notifications` dan `/api/admin/notifications/stats` melaporkan statistik `total_emails`, `sent`, dan `failed`. | **Pass** | Unit Test |
| **TC-08** | Mekanisme Kirim Ulang (*Resend*) Email Gagal oleh Admin | Admin dapat memicu pengiriman ulang email yang gagal dan sistem mendispatch ulang job. | `POST /api/admin/notifications/{id}/resend` merespons sukses; Mailable kembali di-dispatch. | **Pass** | Unit Test |

---

### Bagian B: Pengujian Integrasi Basis Data & Queue (`OrderEmailNotificationDatabaseIntegrationTest`)

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Assertions |
|:---:|---|---|---|:---:|:---:|
| **TC-09** | Validasi Skema & Indeks Tabel `notifications` | Tabel memiliki seluruh kolom wajib dan indeks performa komposit. | Tabel memuat kolom lengkap (`user_id`, `order_id`, `type`, `channel`, `status`, `is_read`, `sent_at`, `failed_at`) dan indeks terdaftar. | **Pass** | 8 |
| **TC-10** | Persistensi Notifikasi saat Pesanan Dibuat | Notifikasi `in_app` dan `email` tersimpan dengan relasi order dan user yang tepat. | Notifikasi ganda (in-app berstatus `sent` dan email berstatus `pending`) tersimpan di DB. | **Pass** | 4 |
| **TC-11** | Persistensi Notifikasi saat Pembayaran Dikonfirmasi | Notifikasi konfirmasi pembayaran tersimpan lengkap ke DB. | Record notifikasi terverifikasi tersimpan dengan type `order_status`. | **Pass** | 4 |
| **TC-12** | Persistensi Notifikasi saat Pesanan Dibatalkan | Notifikasi pembatalan tersimpan mencakup metadata alasan pembatalan. | Record notifikasi pembatalan tersimpan akurat dengan pesan kontekstual. | **Pass** | 4 |
| **TC-13** | Persistensi Notifikasi Perubahan Status Pesanan | Notifikasi terbuat saat status pesanan berubah secara progresif. | Data notifikasi tersimpan saat pesanan beralih status produksi. | **Pass** | 4 |
| **TC-14** | Relasi Eloquent `Order -> notifications` | Entitas `Order` memiliki relasi `hasMany` ke `Notification`. | Relasi mengembalikan koleksi notifikasi terkait order secara presisi. | **Pass** | 2 |
| **TC-15** | Relasi Eloquent `User -> notifications` | Entitas `User` memiliki relasi `hasMany` ke `Notification`. | Relasi mengembalikan seluruh notifikasi milik pengguna yang bersangkutan. | **Pass** | 2 |
| **TC-16** | Relasi Eloquent `Notification -> user & order` | Entitas `Notification` memiliki relasi `belongsTo` ke `User` dan `Order`. | Objek model induk `User` dan `Order` dapat diakses langsung via relasi notifikasi. | **Pass** | 4 |
| **TC-17** | Validasi Query Scope `unread()` | Scope `unread()` menyaring record dengan `is_read = false`. | Query menghasilkan jumlah dan daftar notifikasi belum dibaca yang akurat. | **Pass** | 3 |
| **TC-18** | Validasi Query Scope `email()` | Scope `email()` menyaring record khusus channel email. | Memisahkan notifikasi email dari notifikasi in-app dengan tepat. | **Pass** | 3 |
| **TC-19** | Validasi Query Scope `emailFailed()` | Scope `emailFailed()` menyaring email berstatus gagal menggunakan indeks. | Mengembalikan record email berstatus `failed` secara efisien. | **Pass** | 2 |
| **TC-20** | Validasi Query Scope `emailPending()` | Scope `emailPending()` menyaring antrean email yang belum terkirim. | Record berstatus `pending` tersaring secara presisi. | **Pass** | 2 |
| **TC-21** | Metode Model `markAsSent()` | Memperbarui status menjadi `sent` dan mengisi timestamp `sent_at`. | Status berubah ke `sent` dan `sent_at` terisi waktu saat ini. | **Pass** | 3 |
| **TC-22** | Metode Model `markAsFailed()` | Memperbarui status menjadi `failed` dan mengisi timestamp `failed_at`. | Status berubah ke `failed` dan `failed_at` terisi waktu saat ini. | **Pass** | 3 |
| **TC-23** | Metode Model `markAsRead()` | Memperbarui kolom boolean `is_read` menjadi `true`. | Kolom `is_read` terkonfirmasi bernilai `true`. | **Pass** | 2 |
| **TC-24** | Validasi Helper `isResendable()` | Mengembalikan `true` hanya jika channel `email` dan status `failed`/`pending`. | Kondisi *resendable* tervalidasi secara konsisten. | **Pass** | 5 |
| **TC-25** | Fungsionalitas Resend Notifikasi via Service | Mengubah status kembali ke `pending` dan mendispatch queue job. | Job `SendOrderEmailJob` ter-dispatch dan status DB reset ke `pending`. | **Pass** | 4 |
| **TC-26** | Proteksi Resend untuk Channel Non-Email | Mencegah aksi resend pada notifikasi yang bertipe selain email. | Service mengembalikan nilai `false` dan tidak mendispatch queue. | **Pass** | 2 |
| **TC-27** | Pemicu Notifikasi Admin Update ke "Dikemas" | Perubahan status ke `dikemas` memicu pengiriman notifikasi ke pembeli. | Notifikasi in-app dan email terbuat setelah update status admin. | **Pass** | 4 |
| **TC-28** | Pemicu Notifikasi Admin Update ke "Dikirim" | Perubahan status ke `dikirim` memicu pengiriman notifikasi ke pembeli. | Notifikasi pesanan dikirim berhasil terbuat di database. | **Pass** | 4 |
| **TC-29** | Pemicu Notifikasi Admin Update ke "Selesai" | Perubahan status ke `selesai` memicu pengiriman ucapan terima kasih. | Notifikasi pesanan selesai berhasil tercatat di database. | **Pass** | 4 |
| **TC-30** | Atomisitas Transaksi Basis Data (*Atomic Rollback*) | Kegagalan pembuatan notifikasi tidak merusak transaksi induk. | Penanganan error berjalan terkendali dan integritas DB tetap terjaga. | **Pass** | 3 |
| **TC-31** | Agregasi Statistik Notifikasi Admin | Endpoint `/api/admin/notifications/stats` menghitung data agregat. | Nilai perhitungan total, terkirim, dan gagal 100% cocok dengan isi DB. | **Pass** | 4 |
| **TC-32** | Endpoint Unread Count Menggunakan Relasi Pengguna | Endpoint unread count hanya menghitung notifikasi milik pengguna aktif. | Tidak terjadi kebocoran data antar pengguna (*data isolation*). | **Pass** | 3 |

---

### Bagian C: Pengujian End-to-End Real-Time via Antarmuka Web & Gmail SMTP

| ID | Skenario Pengujian | Hasil yang Diharapkan | Hasil Pengamatan / Aktual | Status | Bukti |
|:---:|---|---|---|:---:|:---:|
| **TC-33** | Checkout Manual via Web & Email Konfirmasi Pembeli | Pembeli menyelesaikan checkout di web; sistem menampilkan pop-up sukses dan email pesanan baru masuk ke Gmail pembeli. | Pesanan `ORD-20261119-RMLRJQ` terbit via pop-up web; Email `OrderCreatedMail` (Sticker Die Cut Astronaut, Rp 55.100) mendarat mulus di Gmail pembeli. | **Pass** | [B01](../docs/PPL-12-03/B01.png), [B02](../docs/PPL-12-03/B02.png), [B03](../docs/PPL-12-03/B03.png) |
| **TC-34** | Notifikasi Email Internal Admin Toko (*Office MSGA*) | Pengelola toko percetakan menerima notifikasi email pesanan baru secara terpisah untuk segera memproses antrean cetak. | Email `[Office MSGA] Pesanan Baru Masuk: ORD-20261119-RMLRJQ` masuk ke inbox admin memuat data pelanggan `user01` dan status `BELUM_BAYAR`. | **Pass** | [B02](../docs/PPL-12-03/B02.png), [B04](../docs/PPL-12-03/B04.png) |
| **TC-35** | Pembatalan Pesanan Mandiri Pembeli dengan Alasan Dinamis | Pembeli membatalkan pesanan di web dan menulis alasan; email pembatalan masuk ke pembeli memuat alasan tersebut secara utuh. | Pembeli membatalkan pesanan dengan input alasan *"gajadi"*. Email berlatar merah `OrderCancelledMail` masuk ke Gmail memuat: *"Penyebab: Pesanan dibatalkan oleh pembeli. Alasan: gajadi"*. | **Pass** | [B05](../docs/PPL-12-03/B05.png), [B06](../docs/PPL-12-03/B06.png) |
| **TC-36** | Transisi Status Pembayaran Lunas di Halaman Web | Status pesanan diubah ke `paid`; halaman detail pembayaran merefleksikan status pembayaran lunas. | Pesanan `ORD-20261119-IVJOJG` (Rp 55.100) diverifikasi; tombol Cek Status Pembayaran menyajikan pembaruan status pembayaran lunas. | **Pass** | [B07](../docs/PPL-12-03/B07.png) |
| **TC-37** | Pengiriman Email Konfirmasi Pembayaran Berhasil (Lunas) | Email konfirmasi pembayaran berhasil masuk ke Gmail pembeli dengan layout hijau dan badge lunas. | Email `PaymentConfirmedMail` masuk ke Gmail pembeli dengan subjek *"Pembayaran Diterima: ORD-20261119-IVJOJG"*, badge hijau *"LUNAS / TERBAYAR"*, rincian biaya, dan tujuan ekspedisi. | **Pass** | [B08](../docs/PPL-12-03/B08.png), [B09](../docs/PPL-12-03/B09.png) |

---

## 3. Bukti Pengujian Visual (Screenshots)

### B01 - Modal Konfirmasi Pesanan Berhasil Dibuat di Web
![B01](../docs/PPL-12-03/B01.png)
> **Catatan QA:** Pesanan `ORD-20261119-RMLRJQ` berhasil terbit melalui modal pop-up checkout di frontend dengan metode QRIS dan total tagihan Rp 55.100.

### B02 - Kotak Masuk Gmail Menerima Notifikasi Ganda (Pembeli & Admin)
![B02](../docs/PPL-12-03/B02.png)
> **Catatan QA:** Sistem otomatis mengirimkan 2 email sekaligus secara *real-time*: satu untuk pembeli (*"Pesanan Dibuat: ORD-20261119-RMLRJQ"*) dan satu untuk pengelola toko (*"[Office MSGA] Pesanan Baru Masuk"*).

### B03 - Tampilan Email Pesanan Berhasil Dibuat untuk Pembeli
![B03](../docs/PPL-12-03/B03.png)
> **Catatan QA:** Email pembeli berdesain biru profesional, menyajikan batas waktu pembayaran (20 Nov 2026, 02:29 WIB), nomor order, metode pembayaran QRIS, serta rincian item produk (*Sticker Die Cut Astronaut* 5x5 cm).

### B04 - Tampilan Email Notifikasi Pesanan Baru untuk Admin Toko (Office MSGA)
![B04](../docs/PPL-12-03/B04.png)
> **Catatan QA:** Email khusus internal toko menyajikan header gelap (*Office MSGA*), nomor order, identitas pelanggan (`user01 - kakabarisan34@gmail.com`), nominal tagihan, dan status awal `BELUM_BAYAR`.

### B05 - Kotak Masuk Gmail Menerima Notifikasi Pembatalan Pesanan
![B05](../docs/PPL-12-03/B05.png)
> **Catatan QA:** Tanda terima email pembatalan pesanan `ORD-20261119-RMLRJQ` masuk secara instan ke kotak masuk utama pengguna pada pukul 10.03 WIB.

### B06 - Email Pesanan Dibatalkan Memuat Alasan Dinamis Pengguna ("gajadi")
![B06](../docs/PPL-12-03/B06.png)
> **Catatan QA:** Banner merah peringatan pembatalan tampil jelas. Sistem terbukti sukses menangkap alasan pembatalan dinamis yang diketikkan pembeli di modal web: **"Penyebab: Pesanan dibatalkan oleh pembeli. Alasan: gajadi"** dengan atribusi **"Dibatalkan oleh: PEMBELI"**.

### B07 - Halaman Detail Pembayaran Web (QRIS & Countdown Timer)
![B07](../docs/PPL-12-03/B07.png)
> **Catatan QA:** Halaman `/pembayaran/[orderId]` menyajikan rincian pesanan `ORD-20261119-IVJOJG` (Rp 55.100), alamat penerima Bangkalan, kurir JNE OKE, instruksi bayar QRIS, dan tombol interaktif *"Cek Status Pembayaran"*.

### B08 - Kotak Masuk Gmail Menerima Konfirmasi Pembayaran Diterima
![B08](../docs/PPL-12-03/B08.png)
> **Catatan QA:** Email bertajuk *"Pembayaran Diterima: ORD-20261119-IVJOJG - Masga Print Store"* berhasil masuk ke inbox Gmail pengguna pada pukul 10.10 WIB.

### B09 - Detail Tampilan Email Pembayaran Berhasil (Badge Hijau Lunas)
![B09](../docs/PPL-12-03/B09.png)
> **Catatan QA:** Tampilan email pembayaran sukses berdesain hijau elegan dengan badge tegas **LUNAS / TERBAYAR**, sapaan nama pembeli (*andhika*), waktu verifikasi pembayaran, metode QRIS, dan alamat pengiriman ekspedisi.

### B10 - Email Konfirmasi Pesanan Metode Virtual Account (VA)
![B10](../docs/PPL-12-03/B10.png)
> **Catatan QA:** Validasi mailable untuk metode pembayaran Virtual Account (`ORD-20261118-6JSN47` seharga Rp 48.100) yang terbukti responsif pada berbagai ukuran layar email client.

---

## 4. Kesimpulan & Rekomendasi QA

1. **Hasil Pengujian Sempurna (100% Pass):**
   Seluruh **37 skenario pengujian** (32 skenario pengujian otomatis backend + 5 skenario verifikasi nyata email Gmail E2E) dinyatakan **LULUS (PASS)** tanpa kendala.
2. **Kesesuaian User Story PPL-12A:**
   Sistem terbukti memenuhi seluruh Kriteria Penerimaan (*Acceptance Criteria*):
   * Email notifikasi terkirim otomatis saat pesanan dibuat, dibayar lunas, dan dibatalkan.
   * Konten email memuat nomor pesanan, status terbaru, rincian biaya, dan alasan pembatalan dinamis (*"gajadi"*).
3. **Kesiapan Produksi (*Production Readiness*):**
   Desain HTML email responsive, teruji sempurna pada aplikasi Google Mail (Gmail), dan arsitektur backend Laravel siap menangani pengiriman email transaksional berskala besar.
