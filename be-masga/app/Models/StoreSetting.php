<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoreSetting extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'is_holiday',
        'holiday_message',
        'auto_cancel_hours',
        'updated_at',
    ];

    protected $casts = [
        'is_holiday' => 'boolean',
        'auto_cancel_hours' => 'integer',
        'updated_at' => 'datetime',
    ];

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
