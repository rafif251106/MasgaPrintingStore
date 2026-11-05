<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DiscountRule extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'name',
        'condition_type',
        'condition_value',
        'discount_type',
        'discount_value',
        'is_active',
        'created_at',
    ];

    protected $casts = [
        'condition_value' => 'decimal:2',
        'discount_value' => 'decimal:2',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
