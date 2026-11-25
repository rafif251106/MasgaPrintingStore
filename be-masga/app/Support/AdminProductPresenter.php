<?php

namespace App\Support;

use App\Models\DesignTemplate;
use App\Models\DiscountRule;
use App\Models\Product;
use App\Models\ProductVariant;

class AdminProductPresenter
{
    public static function category(?Product $product): ?array
    {
        if (! $product?->relationLoaded('category') || ! $product->category) {
            return null;
        }

        return [
            'id' => $product->category->id,
            'name' => $product->category->name,
            'slug' => $product->category->slug,
        ];
    }

    public static function variant(ProductVariant $variant, int $threshold): array
    {
        return [
            'id' => $variant->id,
            'product_id' => $variant->product_id,
            'size_label' => $variant->size_label,
            'width_mm' => $variant->width_mm,
            'height_mm' => $variant->height_mm,
            'weight_gram' => $variant->weight_gram,
            'price' => (float) $variant->price,
            'cost_price' => (float) $variant->cost_price,
            'margin' => (float) $variant->price - (float) $variant->cost_price,
            'stock' => (int) $variant->stock,
            'is_active' => $variant->is_active,
            'is_low_stock' => (int) $variant->stock <= $threshold,
        ];
    }

    public static function template(DesignTemplate $template): array
    {
        return [
            'id' => $template->id,
            'product_id' => $template->product_id,
            'name' => $template->name,
            'image_url' => $template->image_url,
            'is_active' => $template->is_active,
        ];
    }

    public static function discountRule(DiscountRule $rule): array
    {
        return [
            'id' => $rule->id,
            'name' => $rule->name,
            'condition_type' => $rule->condition_type,
            'condition_value' => (float) $rule->condition_value,
            'discount_type' => $rule->discount_type,
            'discount_value' => (float) $rule->discount_value,
            'is_active' => $rule->is_active,
            'created_at' => $rule->created_at,
        ];
    }

    public static function summary(Product $product): array
    {
        $threshold = (int) $product->low_stock_threshold;
        $variants = $product->relationLoaded('variants') ? $product->variants : collect();
        $templates = $product->relationLoaded('designTemplates') ? $product->designTemplates : collect();
        $activeVariants = $variants->where('is_active', true);
        $prices = $activeVariants->map(fn (ProductVariant $variant) => (float) $variant->price);
        $totalStock = (int) $variants->sum('stock');
        $galleryImages = is_array($product->gallery_images) && count($product->gallery_images) > 0
            ? $product->gallery_images
            : ($product->image_url ? [$product->image_url] : []);

        return [
            'id' => $product->id,
            'category_id' => $product->category_id,
            'category' => self::category($product),
            'name' => $product->name,
            'description' => $product->description,
            'image_url' => $product->image_url,
            'gallery_images' => $galleryImages,
            'low_stock_threshold' => $threshold,
            'is_active' => $product->is_active,
            'allow_custom_design' => (bool) ($product->allow_custom_design ?? true),
            'price_min' => $prices->isEmpty() ? null : $prices->min(),
            'price_max' => $prices->isEmpty() ? null : $prices->max(),
            'total_stock' => $totalStock,
            'variants_count' => $variants->count(),
            'active_variants_count' => $activeVariants->count(),
            'has_low_stock' => $variants->contains(
                fn (ProductVariant $variant) => (int) $variant->stock <= $threshold
            ),
            'variants' => $variants
                ->map(fn (ProductVariant $variant) => self::variant($variant, $threshold))
                ->values()
                ->all(),
            'design_templates' => $templates
                ->map(fn (DesignTemplate $template) => self::template($template))
                ->values()
                ->all(),
            'created_at' => $product->created_at,
            'updated_at' => $product->updated_at,
        ];
    }

    public static function detail(Product $product): array
    {
        $data = self::summary($product);

        $templates = $product->relationLoaded('designTemplates')
            ? $product->designTemplates
            : collect();

        $rules = $product->relationLoaded('discountRules')
            ? $product->discountRules
            : collect();

        $data['design_templates'] = $templates
            ->map(fn (DesignTemplate $template) => self::template($template))
            ->values()
            ->all();

        $data['discount_rules'] = $rules
            ->map(fn (DiscountRule $rule) => self::discountRule($rule))
            ->values()
            ->all();

        return $data;
    }
}
