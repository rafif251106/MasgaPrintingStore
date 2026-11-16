# Cetak Biru Arsitektur & Spesifikasi Teknis: Notifikasi Email & Antrean Pesanan Masga Printing

## 1. Ringkasan Eksekutif
Sistem notifikasi asynchronous Masga Printing Store dirancang dengan prinsip arsitektur terdistribusi *Event-Driven* dan *Decoupled Message Queuing*. Modul ini menangani pengiriman email transaksional untuk pesanan pelanggan dan alert pemilik percetakan tanpa memblokir siklus permintaan HTTP (Non-Blocking I/O), menjamin Conversion Rate (CRV) tetap tinggi serta respons API tetap sub-100ms.

---

## 2. Arsitektur Terdistribusi & Pipeline Antrean

```
+---------------------------------------------------------------------------------+
|                               HTTP / EVENT INGRESS                              |
|   (CheckoutController / PaymentController Webhook / OrderCancellationService)   |
+---------------------------------------------------------------------------------+
                                       |
                                       v
                     +-----------------------------------+
                     |     OrderNotificationService      |
                     +-----------------------------------+
                                       |
                   +-------------------+-------------------+
                   |                                       |
                   v                                       v
         [Tabel Notifications]                 [Dispatch Async Job]
         (Audit trail & In-App)               (SendOrderEmailJob)
                   |                                       |
                   |                                       v
                   |                            +----------------------+
                   |                            |     Queue Worker     |
                   |                            | (Redis / DB / SQS)   |
                   |                            +----------------------+
                   |                                       |
                   |               +-----------------------+-----------------------+
                   |               | (Success)                                     | (Fail with Exponential Backoff)
                   v               v                                               v
         +----------------------------------+                            +-------------------+
         | Update Status: 'sent' & sent_at  |                            | Max tries: 3      |
         +----------------------------------+                            | Backoff: 10s, 60s |
                                                                         +-------------------+
                                                                                   | (Exhausted)
                                                                                   v
                                                                         +-------------------+
                                                                         | Status: 'failed'  |
                                                                         | Admin Resend API  |
                                                                         +-------------------+
```

---

## 3. Komponen Utama

### 3.1. Asynchronous Job & Worker
- **Job**: `App\Jobs\SendOrderEmailJob` (`implements ShouldQueue`)
- **Tries**: 3 kali percobaan.
- **Backoff Strategy**: Eksponensial bertahap `[10, 60, 300]` (10 detik, 1 menit, 5 menit).
- **Failure Recovery**: Jika 3x gagal, status di database dicatat sebagai `failed` untuk di-review admin melalui endpoint Resend.

### 3.2. Mailable & Responsive Templates
1. **OrderCreatedMail** (`resources/views/emails/order-created.blade.php`):
   - Rincian item pesanan, alamat tujuan, biaya cetak & ongkir.
   - Timer hitung mundur batas pembayaran (`expires_at`).
   - Tombol instruksi bayar.
2. **PaymentConfirmedMail** (`resources/views/emails/payment-confirmed.blade.php`):
   - Konfirmasi invoice lunas.
   - Perkiraan waktu pengerjaan percetakan.
3. **OrderCancelledMail** (`resources/views/emails/order-cancelled.blade.php`):
   - Alasan pembatalan (misal: kedaluwarsa waktu pembayaran).
   - Tombol buat pesanan baru.
4. **AdminNewOrderMail** (`resources/views/emails/admin-new-order.blade.php`):
   - Notifikasi pesanan baru masuk untuk operator percetakan mempersiapkan file & bahan.

---

## 4. Spesifikasi API Endpoint

### 4.1. Customer Endpoints (`auth:sanctum`)
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/notifications` | Daftar notifikasi pembeli (paginated, filter channel/status) |
| `GET` | `/api/notifications/unread-count` | Jumlah notifikasi belum dibaca |
| `PATCH` | `/api/notifications/{id}/read` | Tandai 1 notifikasi telah dibaca |
| `PATCH` | `/api/notifications/read-all` | Tandai semua notifikasi telah dibaca |

### 4.2. Admin Endpoints (`auth:sanctum` + `admin`)
| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/admin/notifications` | Seluruh log notifikasi sistem |
| `GET` | `/api/admin/notifications/stats` | Metrik agregat status pengiriman (sent, pending, failed) |
| `POST` | `/api/admin/notifications/{id}/resend` | Trigger pengiriman ulang email yang gagal |

---

## 5. Ringkasan Pengujian Otomatis
- **Test Suite**: `tests/Feature/OrderEmailNotificationTest.php` (8 tests, 26 assertions - 100% Pass)
- **Total Suite Proyek**: 181 tests, 770 assertions - 100% Pass
- **OpenAPI Schema**: Tereksport secara otomatis ke `be-masga/public/api.json`.
