# Cetak Biru Arsitektur Basis Data: Integrasi Notifikasi Email Pesanan (PPL-12-02)
**Masga Printing Store** · `be-masga` (Laravel 11 · MySQL / SQLite)

> Dokumen spesifikasi teknis dan cetak biru arsitektur basis data untuk sistem integrasi notifikasi email transaksional dan audit log in-app (*Transactional Order Email & In-App Notification System*). Didesain untuk menjamin ketersediaan tinggi (*High Availability*), kinerja query sub-milidetik berbasis indeks komposit (*Covering Index Optimization*), integritas transaksional (*ACID Compliance*), serta pelacakan kegagalan pengiriman berstandar enterprise.

---

## 1. Ringkasan Eksekutif & Tantangan Arsitektural

Pada platform e-commerce percetakan berskala besar (*Masga Printing Store*), notifikasi status pesanan memiliki signifikansi ganda:
1. **Kepercayaan Pelanggan & Transparansi Pesanan**:
   Pelanggan percetakan kustom memerlukan pembaruan status berkala (pesanan dibuat, pembayaran terverifikasi, file siap diproses/dikemas, pesanan dikirim beserta nomor resi, hingga pesanan selesai atau dibatalkan).
2. **Kinerja Non-Blocking I/O**:
   Pengiriman email berbasis SMTP/API pihak ketiga membutuhkan latensi 500ms–2000ms. Sistem mengadopsi pola asinkronus *Decoupled Message Queuing* dengan persistensi audit trail instan ke basis data sebelum antrean dieksekusi.
3. **Optimasi Beban Query Basis Data**:
   Dengan ribuan pesanan aktif dan pengguna yang membuka feed notifikasi atau memeriksa badge belum dibaca secara simultan, pemindaian tabel tanpa indeks komposit dapat memicu lonjakan penggunaan CPU basis data (*Full Table Scan*).
4. **Mekanisme Retry & SLA Monitoring**:
   Email yang gagal terkirim (misal: *rate limit*, *bounce*, atau *network glitch*) harus tercatat secara eksplisit beserta penanda waktu kegagalan (`failed_at`) sehingga administrator dapat melakukan investigasi dan memicu pengiriman ulang (*Resend API*).

---

## 2. Desain Skema Basis Data & Optimasi Indeks Komposit

### 2.1 Skema Tabel `notifications`

```sql
ALTER TABLE `notifications`
    ADD COLUMN `failed_at` TIMESTAMP NULL AFTER `sent_at`,
    ADD INDEX `idx_notif_user_read_created` (`user_id`, `is_read`, `created_at`),
    ADD INDEX `idx_notif_channel_status` (`channel`, `status`),
    ADD INDEX `idx_notif_order_type` (`order_id`, `type`),
    ADD INDEX `idx_notif_channel_status_created` (`channel`, `status`, `created_at`);
```

### 2.2 Analisis Pemilihan Indeks & Dampak Kinerja

| Nama Indeks | Struktur Kolom | Tujuan Kueri & Operasional | Kompleksitas |
|---|---|---|:---:|
| `idx_notif_user_read_created` | `(user_id, is_read, created_at)` | Mempercepat pengambilan feed notifikasi pembeli (`NotificationController::index`) dan badge counter (`NotificationController::unreadCount`): `WHERE user_id = ? AND is_read = false` | $O(\log N)$ |
| `idx_notif_channel_status` | `(channel, status)` | Mempercepat pemfilteran log notifikasi admin (`Admin\NotificationController::index`) dan kalkulasi agregasi statistik (`Admin\NotificationController::stats`): `WHERE channel = 'email' AND status = 'failed'` | $O(\log N)$ |
| `idx_notif_order_type` | `(order_id, type)` | Mempercepat pencarian seluruh riwayat notifikasi yang terikat pada satu pesanan tertentu | $O(\log N)$ |
| `idx_notif_channel_status_created` | `(channel, status, created_at)` | Mendukung deteksi email tertunggak atau gagal berdasarkan rentang waktu (*SLA alerting & scheduled retry workers*) | $O(\log N)$ |

---

## 3. Relasi Entitas Basis Data & Query Scopes

### 3.1 Relasi Eloquent

* **`Order` $\to$ `Notification`**:
  ```php
  public function notifications(): HasMany
  {
      return $this->hasMany(Notification::class)->orderByDesc('created_at');
  }
  ```
* **`User` $\to$ `Notification`**:
  ```php
  public function notifications(): HasMany
  {
      return $this->hasMany(Notification::class)->orderByDesc('created_at');
  }
  ```
* **`Notification` $\to$ `Order` / `User`**:
  ```php
  public function order(): BelongsTo { return $this->belongsTo(Order::class); }
  public function user(): BelongsTo  { return $this->belongsTo(User::class); }
  ```

### 3.2 Query Scopes Terindeks pada Model `Notification`

* `Notification::unread()`: Memfilter notifikasi yang belum dibaca (`is_read = false`).
* `Notification::email()`: Memfilter notifikasi saluran email (`channel = 'email'`).
* `Notification::inApp()`: Memfilter notifikasi saluran in-app (`channel = 'in_app'`).
* `Notification::emailFailed()`: Memfilter email dengan status gagal (`channel = 'email' AND status = 'failed'`).
* `Notification::emailPending()`: Memfilter email yang masih dalam antrean (`channel = 'email' AND status = 'pending'`).

---

## 4. Siklus Hidup Status Notifikasi & Audit Pengiriman

```
[Event Pesanan]
       │
       ▼
[Notification::create()] ──> status: 'pending' (Email) / 'sent' (In-App)
       │
       ▼
[SendOrderEmailJob::dispatch()]
       │
       ├───────────────────────────────┐
       ▼ (Sukses)                     ▼ (Gagal / Max Tries Exhausted)
[$notification->markAsSent()]    [$notification->markAsFailed()]
status: 'sent'                    status: 'failed'
sent_at: now()                    failed_at: now()
                                       │
                                       ▼
                         [Admin Resend Trigger: resendNotification()]
                         status: 'pending' -> re-dispatch job
```

---

## 5. Integrasi Perubahan Status Pesanan (*State Transition Hooks*)

Sistem mengintegrasikan pengiriman notifikasi otomatis pada seluruh transisi status pesanan:

1. **`Order Created` (Checkout)**:
   - In-app notifikasi ke pembeli (`sent`).
   - Email konfirmasi rincian pesanan ke pembeli (`pending` $\to$ job dispatched).
   - Email notifikasi pesanan masuk ke admin percetakan (`pending` $\to$ job dispatched).
2. **`Payment Confirmed` (Webhook Midtrans)**:
   - In-app notifikasi pembayaran diterima ke pembeli.
   - Email konfirmasi invoice lunas ke pembeli.
3. **`Order Status Updated` (Admin Panel: `dikemas`, `dikirim`, `selesai`)**:
   - In-app notifikasi ke pembeli menginformasikan status pengerjaan/pengiriman.
   - Email notifikasi ke pembeli dengan rincian progres dan nomor resi kurir.
4. **`Order Cancelled` (Auto-Cancel / Pembatalan Manual)**:
   - In-app notifikasi pembatalan ke pembeli beserta alasan pembatalan.
   - Email pemberitahuan pembatalan pesanan.

---

## 6. Matriks Hasil Pengujian Integrasi Basis Data

File Pengujian: **[`tests/Feature/OrderEmailNotificationDatabaseIntegrationTest.php`](file:///c:/laragon/www/MasgaPrintingStore/be-masga/tests/Feature/OrderEmailNotificationDatabaseIntegrationTest.php)**

| No | Metode Pengujian | Aspek Basis Data yang Divalidasi | Hasil |
|---|---|---|:---:|
| 1 | `test_notifications_table_has_required_schema_and_indexes` | Ketersediaan tabel, kolom wajib, kolom `failed_at`, dan tipe status | **PASS** |
| 2 | `test_notification_is_persisted_correctly_on_order_created` | Persistensi notifikasi order created (in-app + 2 email) | **PASS** |
| 3 | `test_notification_is_persisted_correctly_on_payment_confirmed` | Persistensi notifikasi verifikasi pembayaran | **PASS** |
| 4 | `test_notification_is_persisted_correctly_on_order_cancelled` | Persistensi notifikasi pembatalan pesanan | **PASS** |
| 5 | `test_notification_is_persisted_correctly_on_order_status_changed` | Persistensi notifikasi transisi status dikemas, dikirim, selesai | **PASS** |
| 6 | `test_order_has_notifications_relationship` | Relasi `Order::notifications()` bekerja dan mengembalikan koleksi | **PASS** |
| 7 | `test_user_has_notifications_relationship` | Relasi `User::notifications()` memfilter per user_id secara akurat | **PASS** |
| 8 | `test_notification_belongs_to_user_and_order` | Relasi balik `Notification::user()` dan `Notification::order()` | **PASS** |
| 9 | `test_unread_scope_filters_correctly` | Query scope `unread()` menyaring data dengan indeks | **PASS** |
| 10 | `test_email_scope_filters_by_channel_correctly` | Query scope `email()` dan `inApp()` memilah channel | **PASS** |
| 11 | `test_email_failed_scope_uses_channel_status_index` | Query scope `emailFailed()` memanfaatkan indeks `idx_notif_channel_status` | **PASS** |
| 12 | `test_email_pending_scope_filters_pending_emails` | Query scope `emailPending()` menyaring antrean email | **PASS** |
| 13 | `test_mark_as_sent_updates_status_and_sent_at` | Pembaruan status `sent` dan pencatatan timestamp `sent_at` | **PASS** |
| 14 | `test_mark_as_failed_updates_status_and_failed_at` | Pembaruan status `failed` dan pencatatan timestamp `failed_at` | **PASS** |
| 15 | `test_mark_as_read_sets_is_read_to_true` | Aksi `markAsRead()` mengubah flag `is_read` menjadi true | **PASS** |
| 16 | `test_is_resendable_returns_correct_boolean` | Evaluasi kelayakan pengiriman ulang email | **PASS** |
| 17 | `test_resend_notification_dispatches_job_and_resets_status_to_pending` | Mekanisme pengiriman ulang mengubah status ke `pending` dan antrean di-dispatch | **PASS** |
| 18 | `test_resend_notification_returns_false_for_non_email_channel` | Penolakan pengiriman ulang pada notifikasi in-app | **PASS** |
| 19 | `test_admin_update_status_to_dikemas_triggers_notification` | Integrasi controller admin memicu notifikasi saat status menjadi `dikemas` | **PASS** |
| 20 | `test_admin_update_status_to_dikirim_triggers_notification` | Integrasi controller admin memicu notifikasi saat status menjadi `dikirim` | **PASS** |
| 21 | `test_admin_update_status_to_selesai_triggers_notification` | Integrasi controller admin memicu notifikasi saat status menjadi `selesai` | **PASS** |
| 22 | `test_notification_creation_is_atomic_and_rollbacks_on_failure` | Atomisitas transaksi database rollback saat terjadi kegagalan | **PASS** |
| 23 | `test_admin_notification_stats_endpoint_returns_correct_aggregates` | Endpoint `/api/admin/notifications/stats` menghitung agregat via indeks | **PASS** |
| 24 | `test_unread_count_api_endpoint_uses_notification_relation` | Endpoint `/api/notifications/unread-count` menghitung badge counter akurat | **PASS** |

**Hasil Eksekusi Keseluruhan Suite:**
- **OrderEmailNotificationDatabaseIntegrationTest**: 24 tests, 96 assertions — **100% Passed (0 Failures, 0 Errors)**.
- **OrderEmailNotificationTest**: 8 tests, 26 assertions — **100% Passed (0 Failures, 0 Errors)**.
