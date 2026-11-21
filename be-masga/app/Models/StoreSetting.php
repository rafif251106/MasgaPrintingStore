<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class StoreSetting extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'is_holiday',
        'holiday_message',
        'holiday_start',
        'holiday_end',
        'auto_cancel_hours',
        'holiday_activated_count',
        'updated_at',
    ];

    protected $casts = [
        'is_holiday' => 'boolean',
        'holiday_start' => 'datetime',
        'holiday_end' => 'datetime',
        'auto_cancel_hours' => 'integer',
        'holiday_activated_count' => 'integer',
        'updated_at' => 'datetime',
    ];

    /**
     * Mengecek apakah saat ini toko sedang dalam status libur operasional.
     */
    public function isCurrentlyHoliday(): bool
    {
        $now = Carbon::now();

        // Jika flag is_holiday aktif
        if ($this->is_holiday) {
            // Jika ada rentang tanggal berakhir dan waktu sekarang telah melewati tanggal akhir,
            // maka libur telah berakhir secara otomatis.
            if ($this->holiday_end && $now->greaterThan($this->holiday_end)) {
                return false;
            }

            // Jika ada tanggal mulai dan sekarang belum mencapai tanggal mulai,
            // maka libur belum dimulai.
            if ($this->holiday_start && $now->lessThan($this->holiday_start)) {
                return false;
            }

            return true;
        }

        // Jika flag is_holiday false, tetapi ada jadwal rentang waktu dan saat ini berada di dalam rentang tersebut
        if ($this->holiday_start && $this->holiday_end && $now->between($this->holiday_start, $this->holiday_end)) {
            return true;
        }

        return false;
    }

    /**
     * Mengecek apakah toko dapat menerima pesanan baru (kebalikan dari libur).
     */
    public function canAcceptOrders(): bool
    {
        return ! $this->isCurrentlyHoliday();
    }

    /**
     * Mendapatkan pesan notifikasi libur default jika pesan kustom kosong.
     */
    public function getEffectiveHolidayMessage(): string
    {
        if (! empty($this->holiday_message)) {
            return $this->holiday_message;
        }

        return 'Workshop percetakan sedang libur operasional sementara dan tidak dapat menerima pesanan baru.';
    }

    public static function getAutoCancelHours(): int
    {
        return (int) (static::query()->value('auto_cancel_hours') ?? 24);
    }

    public static function setAutoCancelHours(int $hours): self
    {
        $setting = static::query()->first();

        if (! $setting) {
            return static::query()->create(['auto_cancel_hours' => $hours]);
        }

        $setting->update(['auto_cancel_hours' => $hours, 'updated_at' => now()]);

        return $setting;
    }
}
