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
        'failed_at',
        'created_at',
    ];

    protected $casts = [
        'is_read'    => 'boolean',
        'sent_at'    => 'datetime',
        'failed_at'  => 'datetime',
        'created_at' => 'datetime',
    ];

    // -------------------------------------------------------------------------
    // Relasi
    // -------------------------------------------------------------------------

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    // -------------------------------------------------------------------------
    // Query Scopes — memanfaatkan indeks komposit dari migrasi integrasi
    // -------------------------------------------------------------------------

    /** Notifikasi belum dibaca — mendukung idx_notif_user_read_created */
    public function scopeUnread(Builder $query): void
    {
        $query->where('is_read', false);
    }

    /** Filter channel email — mendukung idx_notif_channel_status */
    public function scopeEmail(Builder $query): void
    {
        $query->where('channel', 'email');
    }

    /** Filter channel in-app — mendukung idx_notif_channel_status */
    public function scopeInApp(Builder $query): void
    {
        $query->where('channel', 'in_app');
    }

    /** Filter email yang gagal terkirim — mendukung idx_notif_channel_status */
    public function scopeEmailFailed(Builder $query): void
    {
        $query->where('channel', 'email')->where('status', 'failed');
    }

    /** Filter email yang masih tertunda di antrean — mendukung idx_notif_channel_status */
    public function scopeEmailPending(Builder $query): void
    {
        $query->where('channel', 'email')->where('status', 'pending');
    }

    // -------------------------------------------------------------------------
    // Domain Methods
    // -------------------------------------------------------------------------

    /** Tandai notifikasi sebagai telah dibaca */
    public function markAsRead(): bool
    {
        return $this->update(['is_read' => true]);
    }

    /** Tandai email sebagai berhasil terkirim */
    public function markAsSent(): bool
    {
        return $this->update([
            'status'  => 'sent',
            'sent_at' => now(),
        ]);
    }

    /**
     * Tandai email sebagai gagal terkirim.
     * Kolom `failed_at` dicatat untuk keperluan audit SLA dan resend mechanism.
     */
    public function markAsFailed(): bool
    {
        return $this->update([
            'status'    => 'failed',
            'failed_at' => now(),
        ]);
    }

    /** Periksa apakah notifikasi ini adalah email yang bisa dikirim ulang */
    public function isResendable(): bool
    {
        return $this->channel === 'email'
            && in_array($this->status, ['failed', 'pending'], true)
            && $this->order_id !== null;
    }
}
