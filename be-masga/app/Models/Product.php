<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'category_id',
        'name',
        'description',
        'image_url',
        'gallery_images',
        'low_stock_threshold',
        'is_active',
        'allow_custom_design',
    ];

    protected $casts = [
        'gallery_images' => 'array',
        'low_stock_threshold' => 'integer',
        'is_active' => 'boolean',
        'allow_custom_design' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function activeVariants(): HasMany
    {
        return $this->variants()->where('is_active', true);
    }

    public function designTemplates(): HasMany
    {
        return $this->hasMany(DesignTemplate::class);
    }

    public function discountRules(): HasMany
    {
        return $this->hasMany(DiscountRule::class);
    }

    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }

    public function scopeWithQuantitySold(Builder $query): Builder
    {
        $quantitySold = OrderItem::query()
            ->selectRaw('COALESCE(SUM(order_items.quantity), 0)')
            ->join('product_variants', 'product_variants.id', '=', 'order_items.variant_id')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereColumn('product_variants.product_id', 'products.id')
            ->whereIn('orders.status', ['paid', 'dikemas', 'dikirim', 'selesai'])
            ->whereNotNull('orders.paid_at');

        return $query->addSelect(['quantity_sold' => $quantitySold]);
    }
}
