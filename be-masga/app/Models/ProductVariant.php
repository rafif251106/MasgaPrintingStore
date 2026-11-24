<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProductVariant extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'product_id',
        'size_label',
        'option1_name',
        'option1_value',
        'option2_name',
        'option2_value',
        'width_mm',
        'height_mm',
        'weight_gram',
        'price',
        'cost_price',
        'stock',
        'is_active',
    ];

    protected $casts = [
        'width_mm' => 'integer',
        'height_mm' => 'integer',
        'weight_gram' => 'integer',
        'price' => 'decimal:2',
        'cost_price' => 'decimal:2',
        'stock' => 'integer',
        'is_active' => 'boolean',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}
