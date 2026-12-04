<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderStatusChangedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Order $order, public string $status) {}

    public function envelope(): Envelope
    {
        $subject = match ($this->status) {
            'dikemas' => 'Pesanan Sedang Dikemas',
            'dikirim' => 'Pesanan Telah Dikirim',
            'selesai' => 'Pesanan Telah Tiba',
            default => 'Pembaruan Pesanan',
        };

        return new Envelope(subject: "{$subject}: {$this->order->order_number} | Masga Printing Store");
    }

    public function content(): Content
    {
        return new Content(view: 'emails.order-status-changed', with: [
            'order' => $this->order->loadMissing(['shipment', 'user']),
            'status' => $this->status,
            'statusLabel' => match ($this->status) {
                'dikemas' => 'Sedang dikemas',
                'dikirim' => 'Sedang dikirim',
                'selesai' => 'Telah tiba dan selesai',
                default => $this->status,
            },
        ]);
    }
}
