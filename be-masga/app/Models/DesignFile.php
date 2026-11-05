<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DesignFile extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'original_name',
        'file_path',
        'file_type',
        'file_size_kb',
        'uploaded_at',
    ];

    protected $casts = [
        'file_size_kb' => 'integer',
        'uploaded_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
