<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DesignTemplate;
use App\Models\DiscountRule;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StoreSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    // ─── GET /api/home ────────────────────────────────────────────────

    public function test_home_endpoint_can_be_accessed_without_authentication(): void
    {
        $category = $this->createCategory();
        $product = $this->createProduct($category);
        $this->createVariant($product);
        $this->createTemplate($product);
        $this->createDiscountRule($product);

        StoreSetting::create([
            'is_holiday' => true,
            'holiday_message' => 'Toko libur tanggal 10.',
            'auto_cancel_hours' => 24,
            'updated_at' => now(),
        ]);

        $response = $this->getJson('/api/home');

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.store.is_holiday', true)
            ->assertJsonPath('data.store.is_open', false)
            ->assertJsonPath('data.store.holiday_message', 'Toko libur tanggal 10.')
            ->assertJsonPath('data.stats.total_products', 1)
            ->assertJsonPath('data.stats.total_categories', 1)
            ->assertJsonCount(1, 'data.categories')
            ->assertJsonCount(1, 'data.new_products')
            ->assertJsonCount(1, 'data.promo_products')
            ->assertJsonMissingPath('data.new_products.0.variants.0.cost_price');
    }

    public function test_home_defaults_to_open_store_when_setting_is_missing(): void
    {
        $response = $this->getJson('/api/home');

        $response->assertOk()
            ->assertJsonPath('data.store.is_holiday', false)
            ->assertJsonPath('data.store.is_open', true)
            ->assertJsonPath('data.store.auto_cancel_hours', 24)
            ->assertJsonCount(0, 'data.new_products');
    }

    // ─── GET /api/categories ──────────────────────────────────────────

    public function test_categories_endpoint_returns_active_product_counts(): void
    {
        $category = $this->createCategory('Stiker', 'stiker');
        $otherCategory = $this->createCategory('Banner', 'banner');

        $this->createProduct($category);
        $this->createProduct($category);
        $this->createProduct($category, ['name' => 'Produk Nonaktif', 'is_active' => false]);
        $this->createProduct($otherCategory);

        $response = $this->getJson('/api/categories');

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(2, 'data')
            ->assertJsonFragment([
                'name' => 'Stiker',
                'slug' => 'stiker',
                'products_count' => 2,
            ]);
    }

    // ─── GET /api/products ────────────────────────────────────────────

    public function test_catalog_only_returns_active_products_and_active_variants(): void
    {
        $category = $this->createCategory();
        $activeProduct = $this->createProduct($category);
        $this->createVariant($activeProduct, ['price' => 20000]);
        $this->createVariant($activeProduct, ['price' => 10000, 'is_active' => false]);

        $inactiveProduct = $this->createProduct($category, [
            'name' => 'Produk Nonaktif',
            'is_active' => false,
        ]);
        $this->createVariant($inactiveProduct);

        $response = $this->getJson('/api/products');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $activeProduct->id)
            ->assertJsonPath('data.0.variants_count', 1)
            ->assertJsonPath('data.0.price_min', 20000)
            ->assertJsonPath('data.0.price_max', 20000)
            ->assertJsonMissingPath('data.0.variants.0.cost_price');
    }

    public function test_catalog_can_search_by_product_name_category_and_description(): void
    {
        $sticker = $this->createCategory('Stiker', 'stiker');
        $banner = $this->createCategory('Banner', 'banner');

        $vinyl = $this->createProduct($sticker, [
            'name' => 'Stiker Vinyl',
            'description' => 'Tahan air dan anti gores.',
        ]);
        $this->createVariant($vinyl);

        $bannerProduct = $this->createProduct($banner, [
            'name' => 'Banner Spanduk',
            'description' => 'Bahan flexi berkualitas.',
        ]);
        $this->createVariant($bannerProduct);

        $this->getJson('/api/products?'.http_build_query(['q' => 'vinyl']))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $vinyl->id);

        $this->getJson('/api/products?'.http_build_query(['q' => 'banner']))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $bannerProduct->id);

        $this->getJson('/api/products?'.http_build_query(['q' => 'anti gores']))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $vinyl->id);
    }

    public function test_catalog_can_filter_by_category_slug_and_id(): void
    {
        $sticker = $this->createCategory('Stiker', 'stiker');
        $banner = $this->createCategory('Banner', 'banner');

        $stickerProduct = $this->createProduct($sticker);
        $this->createVariant($stickerProduct);
        $bannerProduct = $this->createProduct($banner);
        $this->createVariant($bannerProduct);

        $this->getJson('/api/products?'.http_build_query(['category' => 'stiker']))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $stickerProduct->id);

        $this->getJson('/api/products?'.http_build_query(['category_id' => $banner->id]))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $bannerProduct->id);
    }

    public function test_catalog_can_filter_by_price_range_and_stock(): void
    {
        $category = $this->createCategory();

        $cheap = $this->createProduct($category, ['name' => 'Murah']);
        $this->createVariant($cheap, ['price' => 10000, 'stock' => 5]);

        $expensive = $this->createProduct($category, ['name' => 'Mahal']);
        $this->createVariant($expensive, ['price' => 100000, 'stock' => 0]);

        $this->getJson('/api/products?'.http_build_query(['max_price' => 50000]))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $cheap->id);

        $this->getJson('/api/products?'.http_build_query(['min_price' => 50000]))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $expensive->id);

        $this->getJson('/api/products?'.http_build_query(['in_stock' => true]))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $cheap->id);
    }

    public function test_catalog_rejects_invalid_price_range(): void
    {
        $this->getJson('/api/products?'.http_build_query([
            'min_price' => 100000,
            'max_price' => 50000,
        ]))->assertStatus(422)
            ->assertJsonPath('status', 'error');
    }

    public function test_catalog_can_sort_by_lowest_price_and_name(): void
    {
        $category = $this->createCategory();

        $middle = $this->createProduct($category, ['name' => 'B Produk']);
        $this->createVariant($middle, ['price' => 20000]);

        $cheapest = $this->createProduct($category, ['name' => 'C Produk']);
        $this->createVariant($cheapest, ['price' => 10000]);

        $mostExpensive = $this->createProduct($category, ['name' => 'A Produk']);
        $this->createVariant($mostExpensive, ['price' => 30000]);

        $this->getJson('/api/products?'.http_build_query(['sort' => 'price_asc']))
            ->assertOk()
            ->assertJsonPath('data.0.id', $cheapest->id)
            ->assertJsonPath('data.1.id', $middle->id)
            ->assertJsonPath('data.2.id', $mostExpensive->id);

        $this->getJson('/api/products?'.http_build_query(['sort' => 'name']))
            ->assertOk()
            ->assertJsonPath('data.0.id', $mostExpensive->id)
            ->assertJsonPath('data.1.id', $middle->id)
            ->assertJsonPath('data.2.id', $cheapest->id);
    }

    public function test_catalog_supports_pagination_metadata(): void
    {
        $category = $this->createCategory();

        foreach (range(1, 3) as $index) {
            $product = $this->createProduct($category, ['name' => 'Produk '.$index]);
            $this->createVariant($product);
        }

        $response = $this->getJson('/api/products?'.http_build_query(['per_page' => 2]));

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 2)
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.last_page', 2)
            ->assertJsonStructure([
                'links' => ['first', 'last', 'prev', 'next'],
            ]);
    }

    // ─── GET /api/products/{id} ───────────────────────────────────────

    public function test_product_detail_returns_active_variants_templates_and_related_products(): void
    {
        $category = $this->createCategory();
        $product = $this->createProduct($category);
        $this->createVariant($product, ['size_label' => '10x10 cm', 'price' => 20000]);
        $this->createVariant($product, ['size_label' => 'Nonaktif', 'is_active' => false]);
        $this->createTemplate($product);

        $related = $this->createProduct($category, ['name' => 'Produk Terkait']);
        $this->createVariant($related);

        $response = $this->getJson('/api/products/'.$product->id);

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.id', $product->id)
            ->assertJsonPath('data.variants_count', 1)
            ->assertJsonPath('data.design_types', ['template', 'custom'])
            ->assertJsonCount(1, 'data.design_templates')
            ->assertJsonCount(1, 'data.related_products')
            ->assertJsonPath('data.related_products.0.id', $related->id)
            ->assertJsonMissingPath('data.variants.0.cost_price');
    }

    public function test_product_detail_only_offers_custom_design_when_no_template_exists(): void
    {
        $category = $this->createCategory();
        $product = $this->createProduct($category);
        $this->createVariant($product);

        $this->getJson('/api/products/'.$product->id)
            ->assertOk()
            ->assertJsonPath('data.design_types', ['custom'])
            ->assertJsonCount(0, 'data.design_templates');
    }

    public function test_product_detail_exposes_variant_prices_and_custom_upload_rules(): void
    {
        $category = $this->createCategory();
        $product = $this->createProduct($category);
        $this->createVariant($product, ['size_label' => '5x5 cm', 'price' => 15000]);
        $this->createVariant($product, ['size_label' => '10x10 cm', 'price' => 25000]);

        $this->getJson('/api/products/'.$product->id)
            ->assertOk()
            ->assertJsonCount(2, 'data.variants')
            ->assertJsonPath('data.variants.0.price', 15000)
            ->assertJsonPath('data.variants.1.price', 25000)
            ->assertJsonPath('data.price_min', 15000)
            ->assertJsonPath('data.price_max', 25000)
            ->assertJsonPath('data.design_upload.allowed_file_types', ['jpg', 'jpeg', 'png', 'pdf'])
            ->assertJsonPath('data.design_upload.max_file_size_kb', 10240)
            ->assertJsonPath('data.design_upload.max_file_size_label', '10 MB');
    }

    public function test_product_detail_returns_404_for_missing_or_inactive_product(): void
    {
        $category = $this->createCategory();
        $inactive = $this->createProduct($category, ['is_active' => false]);

        $this->getJson('/api/products/'.$inactive->id)
            ->assertStatus(404)
            ->assertJsonPath('status', 'error');

        $this->getJson('/api/products/999999')
            ->assertStatus(404)
            ->assertJsonPath('message', 'Produk tidak ditemukan.');
    }

    // ─── Helpers ──────────────────────────────────────────────────────

    private function createCategory(string $name = 'Stiker', string $slug = 'stiker'): Category
    {
        return Category::create([
            'name' => $name,
            'slug' => $slug,
        ]);
    }

    private function createProduct(Category $category, array $overrides = []): Product
    {
        return Product::create(array_merge([
            'category_id' => $category->id,
            'name' => 'Stiker Vinyl',
            'description' => 'Stiker custom berkualitas.',
            'image_url' => 'https://example.com/products/stiker.jpg',
            'low_stock_threshold' => 5,
            'is_active' => true,
        ], $overrides));
    }

    private function createVariant(Product $product, array $overrides = []): ProductVariant
    {
        return ProductVariant::create(array_merge([
            'product_id' => $product->id,
            'size_label' => '10x10 cm',
            'width_mm' => 100,
            'height_mm' => 100,
            'weight_gram' => 50,
            'price' => 25000,
            'cost_price' => 15000,
            'stock' => 10,
            'is_active' => true,
        ], $overrides));
    }

    private function createTemplate(Product $product, array $overrides = []): DesignTemplate
    {
        return DesignTemplate::create(array_merge([
            'product_id' => $product->id,
            'name' => 'Template A',
            'image_url' => 'https://example.com/templates/a.jpg',
            'is_active' => true,
        ], $overrides));
    }

    private function createDiscountRule(Product $product, array $overrides = []): DiscountRule
    {
        return DiscountRule::create(array_merge([
            'product_id' => $product->id,
            'name' => 'Diskon 10%',
            'condition_type' => 'min_quantity',
            'condition_value' => 2,
            'discount_type' => 'percentage',
            'discount_value' => 10,
            'is_active' => true,
            'created_at' => now(),
        ], $overrides));
    }
}
