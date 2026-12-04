<?php

namespace App\Support;

use App\Models\Category;
use App\Models\DesignTemplate;
use App\Models\Product;
use App\Models\ProductVariant;

class ProductPresenter
{
    public static function category(?Category $category): ?array
    {
        if (! $category) {
            return null;
        }

        return [
            'id' => $category->id,
            'name' => $category->name,
            'slug' => $category->slug,
        ];
    }

    public static function variant(ProductVariant $variant): array
    {
        return [
            'id' => $variant->id,
            'size_label' => $variant->size_label,
            'width_mm' => $variant->width_mm,
            'height_mm' => $variant->height_mm,
            'weight_gram' => $variant->weight_gram,
            'price' => (float) $variant->price,
            'stock' => (int) $variant->stock,
            'is_active' => $variant->is_active,
        ];
    }

    public static function template(DesignTemplate $template): array
    {
        return [
            'id' => $template->id,
            'name' => $template->name,
            'image_url' => $template->image_url,
        ];
    }

    public static function summary(Product $product): array
    {
        $variants = $product->relationLoaded('variants') ? $product->variants : collect();
        $templates = $product->relationLoaded('designTemplates') ? $product->designTemplates : collect();
        $firstVariant = $variants->first();
        $firstTemplate = $templates->first();
        $prices = $variants->map(fn (ProductVariant $variant) => (float) $variant->price);
        $totalStock = (int) $variants->sum('stock');
        $galleryImages = is_array($product->gallery_images) && count($product->gallery_images) > 0
            ? $product->gallery_images
            : ($product->image_url ? [$product->image_url] : []);

        return [
            'id' => $product->id,
            'name' => $product->name,
            'description' => $product->description,
            'image_url' => $product->image_url,
            'gallery_images' => $galleryImages,
            'category' => self::category(
                $product->relationLoaded('category') ? $product->category : null
            ),
            'price_min' => $prices->isEmpty() ? null : $prices->min(),
            'price_max' => $prices->isEmpty() ? null : $prices->max(),
            'total_stock' => $totalStock,
            'quantity_sold' => (int) ($product->quantity_sold ?? 0),
            'is_in_stock' => $totalStock > 0,
            'default_variant_id' => $firstVariant?->id,
            'default_template_id' => $firstTemplate?->id,
            'variants_count' => $variants->count(),
            'variants' => $variants
                ->map(fn (ProductVariant $variant) => self::variant($variant))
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

        $discountRules = $product->relationLoaded('discountRules')
            ? $product->discountRules->where('is_active', true)
            : collect();

        $designTypes = [];
        if ($templates->isNotEmpty()) {
            $designTypes[] = 'template';
        }
        if ((bool) ($product->allow_custom_design ?? true)) {
            $designTypes[] = 'custom';
        }
        if ($designTypes === []) {
            $designTypes[] = 'custom';
        }

        $data['design_types'] = $designTypes;

        $data['design_templates'] = $templates
            ->map(fn (DesignTemplate $template) => self::template($template))
            ->values()
            ->all();

        $data['discount_rules'] = $discountRules
            ->map(fn ($r) => [
                'id'              => $r->id,
                'name'            => $r->name,
                'condition_type'  => $r->condition_type,
                'condition_value' => (float) $r->condition_value,
                'discount_type'   => $r->discount_type,
                'discount_value'  => (float) $r->discount_value,
            ])
            ->values()
            ->all();

        $data['design_upload'] = [
            'allowed_file_types' => ['jpg', 'jpeg', 'png', 'pdf'],
            'max_file_size_kb' => 10240,
            'max_file_size_label' => '10 MB',
        ];

        return $data;
    }
}
