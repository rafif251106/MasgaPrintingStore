<?php

namespace App\Services;

use App\Jobs\SendOrderEmailJob;
use App\Mail\AdminNewOrderMail;
use App\Mail\CustomerMessageMail;
use App\Mail\OrderCancelledMail;
use App\Mail\OrderCreatedMail;
use App\Mail\OrderStatusChangedMail;
use App\Mail\PaymentConfirmedMail;
use App\Models\Notification;
use App\Models\Order;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class OrderNotificationService
{
    private function emailEnabled(string $column): bool
    {
        $setting = StoreSetting::query()->first();
        return $setting === null || (bool) $setting->{$column};
    }
    /**
     * Kirim notifikasi email dan in-app saat pesanan berhasil dibuat (Checkout).
     */
    public function sendOrderCreated(Order $order): void
    {
        $order->loadMissing(['user', 'items.variant', 'payment', 'shipment']);

        if (! $order->user) {
            return;
        }

        // 1. Notifikasi In-App untuk Pembeli
        Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'new_order',
            'channel'    => 'in_app',
            'title'      => 'Pesanan Dibuat',
            'message'    => "Pesanan {$order->order_number} berhasil dibuat. Selesaikan pembayaran sebelum batas waktu.",
            'status'     => 'sent',
            'is_read'    => false,
            'sent_at'    => Carbon::now(),
            'created_at' => Carbon::now(),
        ]);

        // Notify every seller immediately, even while the order is waiting for payment.
        $this->sendIncomingOrderToSellers($order);

        if (! $this->emailEnabled('email_new_order_enabled')) {
            return;
        }

        // 2. Notifikasi Email untuk Pembeli (Asynchronous Queue Job)
        $buyerEmailNotif = Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'new_order',
            'channel'    => 'email',
            'title'      => "Konfirmasi Pesanan {$order->order_number}",
            'message'    => "Email konfirmasi pesanan baru dengan total tagihan Rp " . number_format((float) $order->grand_total, 0, ',', '.'),
            'status'     => 'pending',
            'is_read'    => false,
            'created_at' => Carbon::now(),
        ]);

        SendOrderEmailJob::dispatch(
            recipientEmail: $order->user->email,
            mailable: new OrderCreatedMail($order),
            notificationId: $buyerEmailNotif->id
        );

        // 3. Notifikasi Email untuk Admin Toko Percetakan
        $adminEmail = StoreSetting::query()->value('admin_notification_email') ?: config('admin.email', 'admin@masgaprinting.test');
        $adminUser = User::where('role', 'penjual')->where('email', $adminEmail)->first()
            ?? User::where('role', 'penjual')->first();
        if ($adminUser) {
            $adminEmailNotif = Notification::create([
                'user_id'    => $adminUser->id,
                'order_id'   => $order->id,
                'type'       => 'new_order',
                'channel'    => 'email',
                'title'      => "[Admin] Pesanan Baru {$order->order_number}",
                'message'    => "Pesanan baru masuk dari {$order->user->name} dengan total Rp " . number_format((float) $order->grand_total, 0, ',', '.'),
                'status'     => 'pending',
                'is_read'    => false,
                'created_at' => Carbon::now(),
            ]);

            SendOrderEmailJob::dispatch(
                recipientEmail: $adminEmail,
                mailable: new AdminNewOrderMail($order),
                notificationId: $adminEmailNotif->id
            );
        }
    }

    /**
     * Kirim notifikasi saat pembayaran pesanan terkonfirmasi lunas.
     */
    public function sendPaymentConfirmed(Order $order): void
    {
        $order->loadMissing(['user', 'items.variant', 'payment', 'shipment']);

        if (! $order->user) {
            return;
        }

        // 1. In-App Notification
        Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'order_status',
            'channel'    => 'in_app',
            'title'      => 'Pembayaran Diterima',
            'message'    => "Pembayaran untuk pesanan {$order->order_number} telah diverifikasi. Pesanan sedang dipersiapkan.",
            'status'     => 'sent',
            'is_read'    => false,
            'sent_at'    => Carbon::now(),
            'created_at' => Carbon::now(),
        ]);

        if (! $this->emailEnabled('email_payment_enabled')) {
            $this->sendIncomingOrderToSellers($order);
            return;
        }

        // 2. Email Notification (Async Queue)
        $emailNotif = Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'order_status',
            'channel'    => 'email',
            'title'      => "Pembayaran Berhasil: {$order->order_number}",
            'message'    => "Konfirmasi penerimaan pembayaran pesanan {$order->order_number}.",
            'status'     => 'pending',
            'is_read'    => false,
            'created_at' => Carbon::now(),
        ]);

        SendOrderEmailJob::dispatch(
            recipientEmail: $order->user->email,
            mailable: new PaymentConfirmedMail($order),
            notificationId: $emailNotif->id
        );

        $this->sendIncomingOrderToSellers($order);
    }

    /**
     * Beri tahu penjual bahwa pembayaran telah terverifikasi dan pesanan siap diproses.
     */
    public function sendIncomingOrderToSellers(Order $order): void
    {
        $order->loadMissing('user:id,name');

        if (! $order->user) {
            return;
        }

        $now = Carbon::now();

        User::query()->where('role', 'penjual')->each(function (User $seller) use ($order, $now): void {
            $paymentConfirmed = in_array($order->status, ['paid', 'dikemas', 'dikirim', 'selesai'], true);

            Notification::query()->updateOrCreate(
                [
                    'user_id' => $seller->id,
                    'order_id' => $order->id,
                    'type' => 'new_order',
                    'channel' => 'in_app',
                ],
                [
                    'title' => $paymentConfirmed
                        ? "Pesanan Siap Diproses: {$order->order_number}"
                        : "Pesanan Baru: {$order->order_number}",
                    'message' => $paymentConfirmed
                        ? "Pembayaran pesanan dari {$order->user->name} telah terverifikasi. Pesanan siap dikemas."
                        : "Pesanan baru dari {$order->user->name} menunggu pembayaran.",
                    'status' => 'sent',
                    'is_read' => false,
                    'sent_at' => $now,
                    'created_at' => $now,
                ]
            );
        });
    }

    /**
     * Kirim notifikasi saat pesanan dibatalkan (baik auto-cancel maupun manual).
     */
    public function sendOrderCancelled(Order $order, string $cancelledBy, ?string $reason = null): void
    {
        $order->loadMissing(['user']);

        if (! $order->user) {
            return;
        }

        $cancelSource = match ($cancelledBy) {
            'sistem'  => 'oleh sistem (melewati batas waktu)',
            'penjual' => 'oleh admin toko',
            default   => 'atas permintaan Anda',
        };

        // 1. In-App Notification
        Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'order_status',
            'channel'    => 'in_app',
            'title'      => 'Pesanan Dibatalkan',
            'message'    => "Pesanan {$order->order_number} telah dibatalkan {$cancelSource}." . ($reason ? " Alasan: {$reason}" : ''),
            'status'     => 'sent',
            'is_read'    => false,
            'sent_at'    => Carbon::now(),
            'created_at' => Carbon::now(),
        ]);

        if (! $this->emailEnabled('email_cancellation_enabled')) {
            return;
        }

        // 2. Email Notification (Async Queue)
        $emailNotif = Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'order_status',
            'channel'    => 'email',
            'title'      => "Pesanan Dibatalkan: {$order->order_number}",
            'message'    => "Pemberitahuan pembatalan pesanan {$order->order_number}.",
            'status'     => 'pending',
            'is_read'    => false,
            'created_at' => Carbon::now(),
        ]);

        SendOrderEmailJob::dispatch(
            recipientEmail: $order->user->email,
            mailable: new OrderCancelledMail($order, $reason),
            notificationId: $emailNotif->id
        );
    }

    /**
     * Kirim notifikasi saat admin memperbarui status pesanan (dikemas / dikirim / selesai).
     * Dipanggil dari Admin\OrderController::updateStatus() setelah transaksi DB berhasil.
     */
    public function sendOrderStatusChanged(Order $order, string $newStatus): void
    {
        $order->loadMissing(['user']);

        if (! $order->user) {
            return;
        }

        $titleMap = [
            'dikemas' => 'Pesanan Sedang Dikemas',
            'dikirim' => 'Pesanan Telah Dikirim',
            'selesai' => 'Pesanan Selesai',
        ];

        $messageMap = [
            'dikemas' => "Pesanan {$order->order_number} sedang dikemas oleh tim percetakan.",
            'dikirim' => "Pesanan {$order->order_number} telah dikirim. Silakan pantau nomor resi di detail pesanan.",
            'selesai' => "Pesanan {$order->order_number} telah selesai. Terima kasih telah berbelanja di Masga Printing!",
        ];

        $title   = $titleMap[$newStatus]   ?? "Status Pesanan Diperbarui: {$order->order_number}";
        $message = $messageMap[$newStatus] ?? "Status pesanan {$order->order_number} telah berubah menjadi {$newStatus}.";

        // 1. Notifikasi In-App untuk Pembeli
        Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'order_status',
            'channel'    => 'in_app',
            'title'      => $title,
            'message'    => $message,
            'status'     => 'sent',
            'is_read'    => false,
            'sent_at'    => Carbon::now(),
            'created_at' => Carbon::now(),
        ]);

        if (! $this->emailEnabled('email_status_enabled')) {
            return;
        }

        // 2. Notifikasi Email untuk Pembeli (Asynchronous Queue Job)
        $emailNotif = Notification::create([
            'user_id'    => $order->user_id,
            'order_id'   => $order->id,
            'type'       => 'order_status',
            'channel'    => 'email',
            'title'      => $title,
            'message'    => $message,
            'status'     => 'pending',
            'is_read'    => false,
            'created_at' => Carbon::now(),
        ]);

        SendOrderEmailJob::dispatch(
            recipientEmail: $order->user->email,
            mailable: new OrderStatusChangedMail($order, $newStatus),
            notificationId: $emailNotif->id
        );
    }

    /**
     * Kirim ulang notifikasi email yang gagal atau tertunda (Admin Retry Mechanism).
     */
    public function resendNotification(Notification $notification): bool
    {
        if ($notification->channel !== 'email') {
            return false;
        }

        $order = $notification->order;
        $user = $notification->user;

        if (! $order || ! $user) {
            return false;
        }

        $mailable = str_starts_with($notification->title, '[Pesan Admin] ')
            ? new CustomerMessageMail(
                subjectLine: substr($notification->title, strlen('[Pesan Admin] ')),
                messageBody: $notification->message,
                customerName: $user->name,
                orderNumber: $order->order_number,
            )
            : match ($notification->type) {
                'new_order'    => new OrderCreatedMail($order),
                'order_status' => match ($order->status) {
                    'paid' => new PaymentConfirmedMail($order),
                    'batal' => new OrderCancelledMail($order),
                    default => new OrderStatusChangedMail($order, $order->status),
                },
                default        => new OrderCreatedMail($order),
            };

        $notification->update(['status' => 'pending']);

        SendOrderEmailJob::dispatch(
            recipientEmail: $user->email,
            mailable: $mailable,
            notificationId: $notification->id
        );

        return true;
    }
}
