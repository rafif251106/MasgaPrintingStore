<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Order extends Model
{
    protected $fillable = [
        'order_number', 'user_id', 'status', 'is_processed', 'note',
        'subtotal', 'discount_total', 'shipping_cost', 'grand_total',
        'cancelled_by', 'cancellation_reason', 'expires_at', 'paid_at', 'shipped_at', 'completed_at', 'cancelled_at',
        'inventory_deducted',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'discount_total' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
        'grand_total' => 'decimal:2',
        'is_processed' => 'boolean',
        'inventory_deducted' => 'boolean',
        'expires_at' => 'datetime',
        'paid_at' => 'datetime',
        'shipped_at' => 'datetime',
        'completed_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function shipment(): HasOne
    {
        return $this->hasOne(Shipment::class);
    }

    public function payment(): HasOne
    {
        return $this->hasOne(Payment::class);
    }

    public function statusLogs(): HasMany
    {
        return $this->hasMany(OrderStatusLog::class)->orderByDesc('created_at');
    }

    /**
     * Relasi ke seluruh notifikasi yang terkait dengan pesanan ini.
     * Memanfaatkan idx_notif_order_type untuk lookup cepat per pesanan.
     */
    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class)->orderByDesc('created_at');
    }

    public function scopeExpiredUnpaid(Builder $query): Builder
    {
        return $query->where('status', 'belum_bayar')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now());
    }

    public function scopeActiveUnpaid(Builder $query): Builder
    {
        return $query->where('status', 'belum_bayar')
            ->whereNotNull('expires_at')
            ->where('expires_at', '>', now());
    }

    public function scopeCancelled(Builder $query): Builder
    {
        return $query->whereIn('status', ['batal', 'dibatalkan']);
    }

    public function scopeCancelledBy(Builder $query, string $cancelledBy): Builder
    {
        return $query->cancelled()->where('cancelled_by', $cancelledBy);
    }

    public function isUnpaid(): bool
    {
        return $this->status === 'belum_bayar';
    }

    public function isExpired(): bool
    {
        return $this->isUnpaid() && $this->expires_at !== null && $this->expires_at->lte(now());
    }

    public function canBeCancelled(): bool
    {
        return $this->isUnpaid() && ! $this->isExpired();
    }

    public function getRemainingSecondsAttribute(): int
    {
        if (! $this->isUnpaid() || ! $this->expires_at) {
            return 0;
        }

        return max(0, (int) now()->diffInSeconds($this->expires_at, false));
    }
}
