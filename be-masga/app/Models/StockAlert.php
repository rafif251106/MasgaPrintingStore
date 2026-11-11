<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockAlert extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'variant_id',
        'stock_at_alert',
        'threshold',
        'is_read',
    ];

    protected $casts = [
        'stock_at_alert' => 'integer',
        'threshold' => 'integer',
        'is_read' => 'boolean',
    ];

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class);
    }

    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    public function scopeRead($query)
    {
        return $query->where('is_read', true);
    }
}
