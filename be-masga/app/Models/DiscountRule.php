<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
        'starts_at',
        'ends_at',
        'max_uses',
        'used_count',
        'priority',
    ];

    protected $casts = [
        'condition_value' => 'decimal:2',
        'discount_value'  => 'decimal:2',
        'is_active'       => 'boolean',
        'created_at'      => 'datetime',
        'starts_at'       => 'datetime',
        'ends_at'         => 'datetime',
        'max_uses'        => 'integer',
        'used_count'      => 'integer',
        'priority'        => 'integer',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function usageLogs(): HasMany
    {
        return $this->hasMany(DiscountUsageLog::class);
    }

    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true)
              ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
              ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>=', now()));
    }

    public function isEligible(float $subtotal, int $quantity): bool
    {
        if (!$this->is_active) return false;
        if ($this->starts_at && $this->starts_at->gt(now())) return false;
        if ($this->ends_at && $this->ends_at->lt(now())) return false;
        if ($this->max_uses !== null && $this->used_count >= $this->max_uses) return false;

        return match ($this->condition_type) {
            'min_quantity'     => $quantity >= (int) $this->condition_value,
            'min_order_amount' => $subtotal >= (float) $this->condition_value,
            default            => false,
        };
    }

    public function calculateDiscount(float $subtotal): float
    {
        if ($this->discount_type === 'percentage') {
            return round(($subtotal * (float) $this->discount_value) / 100, 2);
        }
        return round(min($subtotal, (float) $this->discount_value), 2);
    }
}
