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
}
