<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'order_id', 'method', 'bank', 'gateway_ref', 'va_number',
        'qr_string', 'amount', 'status', 'expires_at', 'paid_at', 'created_at',
        'snap_token', 'redirect_url', 'midtrans_order_id', 'payment_type',
        'transaction_id', 'transaction_status', 'fraud_status',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'expires_at' => 'datetime',
        'paid_at' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function isMidtrans(): bool
    {
        return in_array($this->method, ['qris', 'va', 'bank_transfer', 'echannel']);
    }
}
