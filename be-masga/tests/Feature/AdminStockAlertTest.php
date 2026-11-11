<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockAlert;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminStockAlertTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_access_stock_alerts(): void
    {
        $this->getJson('/api/admin/stock-alerts')->assertStatus(401);
        $this->patchJson('/api/admin/stock-alerts/1/read')->assertStatus(401);
        $this->patchJson('/api/admin/stock-alerts/read-all')->assertStatus(401);
    }

    public function test_buyer_cannot_access_stock_alerts(): void
    {
        Sanctum::actingAs($this->buyer());

        $this->getJson('/api/admin/stock-alerts')->assertStatus(403);
        $this->patchJson('/api/admin/stock-alerts/read-all')->assertStatus(403);
    }

    public function test_admin_can_list_stock_alerts(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();

        $lowProduct = $this->product($category, ['low_stock_threshold' => 5]);
        $lowVariant = $this->variant($lowProduct, ['stock' => 2]);

        $okProduct = $this->product($category, ['name' => 'Stok Aman', 'low_stock_threshold' => 5]);
        $this->variant($okProduct, ['stock' => 20]);

        StockAlert::create([
            'variant_id' => $lowVariant->id,
            'stock_at_alert' => 2,
            'threshold' => 5,
            'is_read' => false,
        ]);

        StockAlert::create([
            'variant_id' => $lowVariant->id,
            'stock_at_alert' => 1,
            'threshold' => 5,
            'is_read' => true,
        ]);

        $this->getJson('/api/admin/stock-alerts')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/admin/stock-alerts?is_read=0')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.is_read', false);

        $this->getJson('/api/admin/stock-alerts?is_read=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.is_read', true);
    }

    public function test_admin_can_mark_stock_alert_as_read(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category, ['low_stock_threshold' => 5]);
        $variant = $this->variant($product, ['stock' => 2]);

        $alert = StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => 2,
            'threshold' => 5,
            'is_read' => false,
        ]);

        $this->patchJson("/api/admin/stock-alerts/{$alert->id}/read")
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.is_read', true);

        $this->assertDatabaseHas('stock_alerts', [
            'id' => $alert->id,
            'is_read' => true,
        ]);
    }

    public function test_admin_can_mark_all_stock_alerts_as_read(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category, ['low_stock_threshold' => 5]);
        $variant = $this->variant($product, ['stock' => 2]);

        StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => 2,
            'threshold' => 5,
            'is_read' => false,
        ]);
        StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => 1,
            'threshold' => 5,
            'is_read' => false,
        ]);

        $this->patchJson('/api/admin/stock-alerts/read-all')
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseCount('stock_alerts', 2);
        $this->assertDatabaseMissing('stock_alerts', ['is_read' => false]);
    }

    public function test_alert_generated_when_variant_stock_drops_below_threshold(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category, ['low_stock_threshold' => 5]);
        $variant = $this->variant($product, ['stock' => 10]);

        $this->assertDatabaseMissing('stock_alerts', ['variant_id' => $variant->id]);

        $this->patchJson("/api/admin/products/{$product->id}/variants/{$variant->id}/stock", [
            'stock' => 3,
        ])->assertOk();

        $this->assertDatabaseHas('stock_alerts', [
            'variant_id' => $variant->id,
            'stock_at_alert' => 3,
            'threshold' => 5,
            'is_read' => false,
        ]);
    }

    public function test_alert_not_generated_when_stock_above_threshold(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category, ['low_stock_threshold' => 5]);
        $variant = $this->variant($product, ['stock' => 3]);

        $this->patchJson("/api/admin/products/{$product->id}/variants/{$variant->id}/stock", [
            'stock' => 10,
        ])->assertOk();

        $this->assertDatabaseMissing('stock_alerts', ['variant_id' => $variant->id]);
    }

    public function test_duplicate_unread_alert_not_created(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category, ['low_stock_threshold' => 5]);
        $variant = $this->variant($product, ['stock' => 2]);

        StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => 2,
            'threshold' => 5,
            'is_read' => false,
        ]);

        $this->patchJson("/api/admin/products/{$product->id}/variants/{$variant->id}/stock", [
            'stock' => 1,
        ])->assertOk();

        $this->assertDatabaseCount('stock_alerts', 1);
    }

    public function test_new_alert_created_after_previous_marked_read(): void
    {
        Sanctum::actingAs($this->admin());

        $category = $this->category();
        $product = $this->product($category, ['low_stock_threshold' => 5]);
        $variant = $this->variant($product, ['stock' => 2]);

        $alert = StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => 2,
            'threshold' => 5,
            'is_read' => false,
        ]);

        $this->patchJson("/api/admin/stock-alerts/{$alert->id}/read")->assertOk();

        $this->patchJson("/api/admin/products/{$product->id}/variants/{$variant->id}/stock", [
            'stock' => 1,
        ])->assertOk();

        $this->assertDatabaseCount('stock_alerts', 2);
        $this->assertDatabaseHas('stock_alerts', [
            'variant_id' => $variant->id,
            'stock_at_alert' => 1,
            'is_read' => false,
        ]);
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
