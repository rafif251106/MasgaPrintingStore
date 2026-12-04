<?php

namespace App\Jobs;

use App\Models\Notification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendOrderEmailJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    /**
     * Jumlah percobaan maksimal sebelum job dinyatakan gagal.
     */
    public int $tries = 3;

    /**
     * Waktu tunda eksponensial (detik) antar percobaan ulang jika pengiriman gagal.
     */
    public array $backoff = [10, 60, 300];

    public function __construct(
        public string $recipientEmail,
        public Mailable $mailable,
        public int $notificationId
    ) {}

    public function handle(): void
    {
        Mail::to($this->recipientEmail)->send($this->mailable);

        $notification = Notification::find($this->notificationId);
        if ($notification) {
            $notification->markAsSent();
        }

        Log::info("Email notifikasi pesanan berhasil dikirim ke: {$this->recipientEmail}", [
            'notification_id' => $this->notificationId,
            'mailable'        => get_class($this->mailable),
        ]);
    }

    public function failed(\Throwable $exception): void
    {
        $notification = Notification::find($this->notificationId);
        if ($notification) {
            $notification->markAsFailed();
        }

        Log::error("Gagal mengirim email notifikasi pesanan ke: {$this->recipientEmail}", [
            'notification_id' => $this->notificationId,
            'error'           => $exception->getMessage(),
        ]);
    }
}
