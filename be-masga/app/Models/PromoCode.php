<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

class PromoCode extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'discount_rule_id',
        'code',
        'max_uses',
        'used_count',
        'is_active',
        'created_at',
    ];

    protected $casts = [
        'max_uses'   => 'integer',
        'used_count' => 'integer',
        'is_active'  => 'boolean',
        'created_at' => 'datetime',
    ];

    public function discountRule(): BelongsTo
    {
        return $this->belongsTo(DiscountRule::class);
    }

    /**
     * Gunakan kode promo ini secara atomic (race-condition safe).
     * Mengembalikan true jika berhasil, false jika kuota habis.
     */
    public function redeem(): bool
    {
        $affected = static::where('id', $this->id)
            ->where('is_active', true)
            ->where(fn ($q) => $q->whereNull('max_uses')->orWhereRaw('used_count < max_uses'))
            ->update(['used_count' => DB::raw('used_count + 1')]);

        return $affected > 0;
    }

    public function isAvailable(): bool
    {
        if (!$this->is_active) return false;
        if ($this->max_uses === null) return true;
        return $this->used_count < $this->max_uses;
    }
}
