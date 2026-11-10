<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'order_id', 'variant_id', 'discount_rule_id',
        'design_template_id', 'design_file_id', 'product_name',
        'size_label', 'design_type', 'quantity', 'unit_price',
        'unit_cost', 'discount_amount', 'subtotal',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'unit_price' => 'decimal:2',
        'unit_cost' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'subtotal' => 'decimal:2',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function variant(): BelongsTo
    {
        return $this->belongsTo(ProductVariant::class, 'variant_id');
    }

    public function discountRule(): BelongsTo
    {
        return $this->belongsTo(DiscountRule::class, 'discount_rule_id');
    }

    public function designTemplate(): BelongsTo
    {
        return $this->belongsTo(DesignTemplate::class, 'design_template_id');
    }

    public function designFile(): BelongsTo
    {
        return $this->belongsTo(DesignFile::class, 'design_file_id');
    }
}
