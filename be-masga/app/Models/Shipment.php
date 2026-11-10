<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Shipment extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'order_id', 'recipient_name', 'recipient_phone', 'shipping_address',
        'city', 'province', 'postal_code', 'courier', 'service',
        'total_weight_gram', 'package_length_cm', 'package_width_cm',
        'package_height_cm', 'tracking_number', 'tracking_url',
    ];

    protected $casts = [
        'total_weight_gram' => 'integer',
        'package_length_cm' => 'decimal:1',
        'package_width_cm' => 'decimal:1',
        'package_height_cm' => 'decimal:1',
        'package_weight_cm' => 'decimal:1',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
