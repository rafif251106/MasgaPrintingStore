<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notification extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'order_id',
        'type',
        'channel',
        'title',
        'message',
        'status',
        'is_read',
        'sent_at',
        'created_at',
    ];

    protected $casts = [
        'is_read'    => 'boolean',
        'sent_at'    => 'datetime',
        'created_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function scopeUnread(Builder $query): void
    {
        $query->where('is_read', false);
    }

    public function scopeEmail(Builder $query): void
    {
        $query->where('channel', 'email');
    }

    public function scopeInApp(Builder $query): void
    {
        $query->where('channel', 'in_app');
    }

    public function markAsRead(): bool
    {
        return $this->update(['is_read' => true]);
    }

    public function markAsSent(): bool
    {
        return $this->update([
            'status'  => 'sent',
            'sent_at' => now(),
        ]);
    }

    public function markAsFailed(): bool
    {
        return $this->update([
            'status' => 'failed',
        ]);
    }
}
