<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class EmailVerificationCodeMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public string $customerName, public string $code) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Kode verifikasi email | Masga Printing Store');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.email-verification-code', with: [
            'customerName' => $this->customerName,
            'code' => $this->code,
        ]);
    }
}
