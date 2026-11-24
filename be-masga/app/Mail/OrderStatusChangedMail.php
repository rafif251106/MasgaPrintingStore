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
        return new Envelope(subject: "Pembaruan Pesanan {$this->order->order_number}");
    }

    public function content(): Content
    {
        return new Content(view: 'emails.order-status-changed', with: [
            'order' => $this->order->loadMissing(['shipment', 'user']),
            'statusLabel' => match ($this->status) {
                'dikemas' => 'Sedang dikemas', 'dikirim' => 'Sedang dikirim', 'selesai' => 'Selesai', default => $this->status,
            },
        ]);
    }
}
