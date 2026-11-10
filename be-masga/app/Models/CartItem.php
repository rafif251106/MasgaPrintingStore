<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CartItem extends Model
{
    public $timestamps = false;

    protected static function booted(): void
    {
        static::creating(function (CartItem $item) {
            if (empty($item->created_at)) {
                $item->created_at = now();
            }
        });
    }

    protected $fillable = [
        'cart_id', 'variant_id', 'design_type',
        'design_template_id', 'design_file_id', 'quantity',
    ];

    protected $casts = [
        'quantity' => 'integer',
    ];

    public function cart(): BelongsTo
    {
        return $this->belongsTo(Cart::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'variant_id');
    }

    public function designTemplate(): BelongsTo
    {
        return $this->belongsTo(DesignTemplate::class, 'design_template_id');
    }

    public function designFile(): BelongsTo
    {
        return $this->belongsTo(DesignFile::class, 'design_file_id');
    }
}
