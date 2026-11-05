<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminProductManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_admin_product_endpoints(): void
    {
        $this->getJson('/api/admin/products')->assertStatus(401);
    }

    public function test_buyer_cannot_access_admin_product_endpoints(): void
    {
        Sanctum::actingAs($this->buyer());

        $this->getJson('/api/admin/products')
            ->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }

    public function test_admin_can_list_products_including_inactive_with_admin_fields(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();

        $active = $this->product($category, ['low_stock_threshold' => 5]);
        $this->variant($active, ['price' => 25000, 'cost_price' => 15000, 'stock' => 3]);

        $inactive = $this->product($category, [
            'name' => 'Produk Nonaktif',
            'is_active' => false,
            'low_stock_threshold' => 5,
        ]);
        $this->variant($inactive, ['price' => 40000, 'cost_price' => 20000, 'stock' => 20]);

        $this->getJson('/api/admin/products')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('meta.total', 2);

        $this->getJson('/api/admin/products?q=Stiker Vinyl')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.variants.0.cost_price', 15000)
            ->assertJsonPath('data.0.has_low_stock', true)
            ->assertJsonPath('data.0.price_min', 25000)
            ->assertJsonPath('data.0.total_stock', 3);

        $this->getJson('/api/admin/products?is_active=0')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $inactive->id);

        $this->getJson('/api/admin/products?low_stock=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $active->id);

        $this->getJson('/api/admin/products?q=nonaktif')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $inactive->id);
    }

    public function test_admin_can_create_product_with_variants_and_templates(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();

        $response = $this->postJson('/api/admin/products', [
            'category_id' => $category->id,
            'name' => '  Stiker Custom  ',
            'description' => 'Stiker berkualitas.',
            'low_stock_threshold' => 4,
            'is_active' => true,
            'variants' => [
                [
                    'size_label' => '10x10 cm',
                    'width_mm' => 100,
                    'height_mm' => 100,
                    'weight_gram' => 50,
                    'price' => 25000,
                    'cost_price' => 15000,
                    'stock' => 10,
                ],
                [
                    'size_label' => '20x20 cm',
                    'width_mm' => 200,
                    'height_mm' => 200,
                    'weight_gram' => 100,
                    'price' => 45000,
                    'cost_price' => 30000,
                    'stock' => 2,
                ],
            ],
            'design_templates' => [
                [
                    'name' => 'Template A',
                    'image_url' => 'https://example.com/template-a.jpg',
                ],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.name', 'Stiker Custom')
            ->assertJsonPath('data.price_min', 25000)
            ->assertJsonPath('data.price_max', 45000)
            ->assertJsonPath('data.total_stock', 12)
            ->assertJsonPath('data.variants_count', 2)
            ->assertJsonPath('data.has_low_stock', true)
            ->assertJsonCount(1, 'data.design_templates');

        $productId = $response->json('data.id');

        $this->assertDatabaseHas('products', [
            'id' => $productId,
            'name' => 'Stiker Custom',
            'category_id' => $category->id,
        ]);
        $this->assertDatabaseCount('product_variants', 2);
        $this->assertDatabaseHas('design_templates', [
            'product_id' => $productId,
            'name' => 'Template A',
        ]);
    }

    public function test_create_product_requires_at_least_one_variant(): void
    {
        Sanctum::actingAs($this->admin());

        $this->postJson('/api/admin/products', [
            'category_id' => $this->category()->id,
            'name' => 'Tanpa Varian',
            'variants' => [],
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['variants']);
    }

    public function test_admin_can_update_product_and_sync_variants(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category);
        $keptVariant = $this->variant($product, ['size_label' => '10x10 cm', 'price' => 25000]);
        $removedVariant = $this->variant($product, ['size_label' => '20x20 cm', 'price' => 45000]);

        $response = $this->putJson('/api/admin/products/'.$product->id, [
            'name' => 'Nama Baru',
            'variants' => [
                [
                    'id' => $keptVariant->id,
                    'size_label' => '10x10 cm',
                    'width_mm' => 100,
                    'height_mm' => 100,
                    'weight_gram' => 50,
                    'price' => 27000,
                    'cost_price' => 16000,
                    'stock' => 8,
                ],
                [
                    'size_label' => '30x30 cm',
                    'width_mm' => 300,
                    'height_mm' => 300,
                    'weight_gram' => 150,
                    'price' => 60000,
                    'cost_price' => 40000,
                    'stock' => 5,
                ],
            ],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.name', 'Nama Baru')
            ->assertJsonPath('data.variants_count', 2);

        $this->assertDatabaseHas('products', ['id' => $product->id, 'name' => 'Nama Baru']);
        $this->assertDatabaseHas('product_variants', [
            'id' => $keptVariant->id,
            'price' => 27000,
        ]);
        $this->assertDatabaseMissing('product_variants', ['id' => $removedVariant->id]);
        $this->assertDatabaseHas('product_variants', [
            'product_id' => $product->id,
            'size_label' => '30x30 cm',
        ]);
    }

    public function test_admin_can_update_variant_stock_and_toggle_product_active(): void
    {
        Sanctum::actingAs($this->admin());

        $product = $this->product($this->category());
        $variant = $this->variant($product, ['stock' => 10]);

        $this->patchJson("/api/admin/products/{$product->id}/variants/{$variant->id}/stock", [
            'stock' => 2,
        ])->assertOk()
            ->assertJsonPath('data.stock', 2)
            ->assertJsonPath('data.is_low_stock', true);

        $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock' => 2]);

        $this->patchJson("/api/admin/products/{$product->id}/toggle-active")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->assertDatabaseHas('products', ['id' => $product->id, 'is_active' => false]);
    }

    public function test_admin_can_manage_design_templates(): void
    {
        Sanctum::actingAs($this->admin());

        $product = $this->product($this->category());

        $created = $this->postJson("/api/admin/products/{$product->id}/design-templates", [
            'name' => 'Template Baru',
            'image_url' => 'https://example.com/template-baru.jpg',
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Template Baru');

        $templateId = $created->json('data.id');

        $this->patchJson("/api/admin/products/{$product->id}/design-templates/{$templateId}", [
            'is_active' => false,
        ])->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->deleteJson("/api/admin/products/{$product->id}/design-templates/{$templateId}")
            ->assertOk();

        $this->assertDatabaseMissing('design_templates', ['id' => $templateId]);
    }

    public function test_admin_can_filter_by_category_and_sort_by_price_and_stock(): void
    {
        Sanctum::actingAs($this->admin());

        $sticker = $this->category('Stiker', 'stiker');
        $banner = $this->category('Banner', 'banner');

        $cheap = $this->product($sticker, ['name' => 'Produk Murah']);
        $this->variant($cheap, ['price' => 10000, 'stock' => 1]);

        $expensive = $this->product($banner, ['name' => 'Produk Mahal']);
        $this->variant($expensive, ['price' => 90000, 'stock' => 50]);

        $middle = $this->product($sticker, ['name' => 'Produk Sedang']);
        $this->variant($middle, ['price' => 50000, 'stock' => 10]);

        $this->getJson('/api/admin/products?category=stiker')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/admin/products?category_id='.$banner->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $expensive->id);

        $this->getJson('/api/admin/products?sort=price_asc')
            ->assertOk()
            ->assertJsonPath('data.0.id', $cheap->id)
            ->assertJsonPath('data.1.id', $middle->id)
            ->assertJsonPath('data.2.id', $expensive->id);

        $this->getJson('/api/admin/products?sort=stock_desc')
            ->assertOk()
            ->assertJsonPath('data.0.id', $expensive->id)
            ->assertJsonPath('data.1.id', $middle->id)
            ->assertJsonPath('data.2.id', $cheap->id);
    }

    public function test_template_used_in_orders_is_deactivated_instead_of_deleted(): void
    {
        Sanctum::actingAs($this->admin());

        $buyer = $this->buyer();
        $product = $this->product($this->category());
        $variant = $this->variant($product);

        $template = DB::table('design_templates')->insertGetId([
            'product_id' => $product->id,
            'name' => 'Template Terpakai',
            'image_url' => 'https://example.com/templates/terpakai.jpg',
            'is_active' => true,
        ]);

        $orderId = DB::table('orders')->insertGetId([
            'order_number' => 'ORD-TEST-002',
            'user_id' => $buyer->id,
            'subtotal' => 25000,
            'grand_total' => 25000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('order_items')->insert([
            'order_id' => $orderId,
            'variant_id' => $variant->id,
            'design_template_id' => $template,
            'product_name' => $product->name,
            'size_label' => $variant->size_label,
            'design_type' => 'template',
            'quantity' => 1,
            'unit_price' => 25000,
            'unit_cost' => 15000,
            'subtotal' => 25000,
        ]);

        $this->deleteJson("/api/admin/products/{$product->id}/design-templates/{$template}")
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->assertDatabaseHas('design_templates', [
            'id' => $template,
            'is_active' => false,
        ]);
    }

    public function test_admin_cannot_delete_product_that_is_used_in_orders(): void
    {
        Sanctum::actingAs($this->admin());

        $buyer = $this->buyer();
        $product = $this->product($this->category());
        $variant = $this->variant($product);

        $orderId = DB::table('orders')->insertGetId([
            'order_number' => 'ORD-TEST-001',
            'user_id' => $buyer->id,
            'subtotal' => 25000,
            'grand_total' => 25000,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('order_items')->insert([
            'order_id' => $orderId,
            'variant_id' => $variant->id,
            'product_name' => $product->name,
            'size_label' => $variant->size_label,
            'design_type' => 'custom',
            'quantity' => 1,
            'unit_price' => 25000,
            'unit_cost' => 15000,
            'subtotal' => 25000,
        ]);

        $this->deleteJson('/api/admin/products/'.$product->id)
            ->assertStatus(409)
            ->assertJsonPath('status', 'error');

        $this->assertDatabaseHas('products', ['id' => $product->id]);
    }

    public function test_admin_can_delete_unused_product(): void
    {
        Sanctum::actingAs($this->admin());

        $product = $this->product($this->category());
        $this->variant($product);

        $this->deleteJson('/api/admin/products/'.$product->id)
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
        $this->assertDatabaseMissing('product_variants', ['product_id' => $product->id]);
    }

    public function test_admin_product_stats_are_returned(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $active = $this->product($category);
        $this->variant($active, ['stock' => 2]);

        $inactive = $this->product($category, ['name' => 'Nonaktif', 'is_active' => false]);
        $this->variant($inactive, ['stock' => 10]);

        $this->getJson('/api/admin/products/stats')
            ->assertOk()
            ->assertJsonPath('data.total_products', 2)
            ->assertJsonPath('data.active_products', 1)
            ->assertJsonPath('data.inactive_products', 1)
            ->assertJsonPath('data.low_stock_products', 1)
            ->assertJsonPath('data.total_categories', 1)
            ->assertJsonPath('data.total_variants', 2)
            ->assertJsonPath('data.total_stock', 12);
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => 'penjual']);
    }

    private function buyer(): User
    {
        return User::factory()->create(['role' => 'pembeli']);
    }

    private function category(string $name = 'Stiker', string $slug = 'stiker'): Category
    {
        return Category::create(['name' => $name, 'slug' => $slug]);
    }

    private function product(Category $category, array $overrides = []): Product
    {
        return Product::create(array_merge([
            'category_id' => $category->id,
            'name' => 'Stiker Vinyl',
            'description' => 'Stiker custom.',
            'image_url' => 'https://example.com/products/stiker.jpg',
            'low_stock_threshold' => 5,
            'is_active' => true,
        ], $overrides));
    }

    private function variant(Product $product, array $overrides = []): ProductVariant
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
}
