<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\DiscountRule;
use App\Models\DiscountUsageLog;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\PromoCode;
use App\Models\User;
use App\Services\DiscountService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DiscountAdvancedTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'penjual']);
    }

    private function buyer(): User
    {
        return User::factory()->create(['role' => 'pembeli']);
    }

    private function product(): Product
    {
        $category = Category::create(['name' => 'Stiker Vinyl', 'slug' => 'stiker-vinyl']);

        return Product::create([
            'category_id'         => $category->id,
            'name'                => 'Stiker Vinyl Die Cut',
            'description'         => 'Stiker vinyl anti air',
            'image_url'           => 'https://example.com/vinyl.jpg',
            'low_stock_threshold' => 5,
            'is_active'           => true,
        ]);
    }

    private function variant(Product $product, array $overrides = []): ProductVariant
    {
        return ProductVariant::create(array_merge([
            'product_id'  => $product->id,
            'size_label'  => '5x5 cm',
            'width_mm'    => 50,
            'height_mm'   => 50,
            'weight_gram' => 5,
            'price'       => 10000,
            'cost_price'  => 5000,
            'stock'       => 100,
            'is_active'   => true,
        ], $overrides));
    }

    public function test_discount_rule_respects_time_validity(): void
    {
        $product = $this->product();
        $variant = $this->variant($product);
        $service = app(DiscountService::class);

        // Rule yang sudah kedaluwarsa (kemarin)
        $expiredRule = DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Expired Promo',
            'condition_type'  => 'min_quantity',
            'condition_value' => 5,
            'discount_type'   => 'percentage',
            'discount_value'  => 50,
            'is_active'       => true,
            'starts_at'       => now()->subDays(5),
            'ends_at'         => now()->subDay(),
        ]);

        $calc = $service->calculateForVariant($variant, 10);
        $this->assertFalse($calc['has_discount']);

        // Rule yang berlaku sekarang
        $expiredRule->update([
            'starts_at' => now()->subDay(),
            'ends_at'   => now()->addDay(),
        ]);
        $service->invalidateCache($product->id);

        $calcActive = $service->calculateForVariant($variant, 10);
        $this->assertTrue($calcActive['has_discount']);
        $this->assertEquals(50000, $calcActive['discount_amount']);
    }

    public function test_discount_rule_respects_max_uses_quota(): void
    {
        $product = $this->product();
        $variant = $this->variant($product);
        $service = app(DiscountService::class);

        // Kuota 1, sudah terpakai 1
        DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Flash Sale Kuota 1',
            'condition_type'  => 'min_quantity',
            'condition_value' => 1,
            'discount_type'   => 'fixed',
            'discount_value'  => 2000,
            'is_active'       => true,
            'max_uses'        => 1,
            'used_count'      => 1,
        ]);

        $calc = $service->calculateForVariant($variant, 2);
        $this->assertFalse($calc['has_discount']);
    }

    public function test_authenticated_user_can_validate_promo_code(): void
    {
        $user = $this->buyer();
        Sanctum::actingAs($user);

        $product = $this->product();
        $rule = DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Promo Diskon Rp 10.000',
            'condition_type'  => 'min_order_amount',
            'condition_value' => 50000,
            'discount_type'   => 'fixed',
            'discount_value'  => 10000,
            'is_active'       => true,
        ]);

        PromoCode::create([
            'discount_rule_id' => $rule->id,
            'code'             => 'HEMAT10K',
            'max_uses'         => 100,
            'used_count'       => 0,
            'is_active'        => true,
            'created_at'       => now(),
        ]);

        // Cart total di bawah syarat (Rp 30.000 < 50.000)
        $responseFail = $this->postJson('/api/promo-codes/validate', [
            'code'       => 'HEMAT10K',
            'cart_total' => 30000,
        ]);
        $responseFail->assertStatus(422)
            ->assertJsonPath('status', 'error');

        // Cart total memenuhi syarat (Rp 80.000 >= 50.000)
        $responseSuccess = $this->postJson('/api/promo-codes/validate', [
            'code'       => 'HEMAT10K',
            'cart_total' => 80000,
        ]);
        $responseSuccess->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.discount_amount', 10000)
            ->assertJsonPath('data.final_total', 70000);
    }

    public function test_admin_can_crud_promo_codes(): void
    {
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        $product = $this->product();
        $rule = DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Promo Spesial',
            'condition_type'  => 'min_quantity',
            'condition_value' => 2,
            'discount_type'   => 'percentage',
            'discount_value'  => 15,
            'is_active'       => true,
        ]);

        // Create
        $createRes = $this->postJson('/api/admin/promo-codes', [
            'discount_rule_id' => $rule->id,
            'code'             => 'PROMO15',
            'max_uses'         => 50,
            'is_active'        => true,
        ]);
        $createRes->assertStatus(201)
            ->assertJsonPath('data.code', 'PROMO15');

        $promoId = $createRes->json('data.id');

        // List
        $this->getJson('/api/admin/promo-codes')
            ->assertStatus(200)
            ->assertJsonStructure(['status', 'data' => ['data']]);

        // Show
        $this->getJson("/api/admin/promo-codes/{$promoId}")
            ->assertStatus(200)
            ->assertJsonPath('data.code', 'PROMO15');

        // Update
        $this->putJson("/api/admin/promo-codes/{$promoId}", [
            'max_uses' => 75,
        ])->assertStatus(200)
          ->assertJsonPath('data.max_uses', 75);

        // Toggle Active
        $this->patchJson("/api/admin/promo-codes/{$promoId}/toggle-active")
            ->assertStatus(200)
            ->assertJsonPath('data.is_active', false);

        // Delete
        $this->deleteJson("/api/admin/promo-codes/{$promoId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('promo_codes', ['id' => $promoId]);
    }

    public function test_admin_can_view_discount_usage_logs(): void
    {
        $admin = $this->admin();
        $buyer = $this->buyer();
        Sanctum::actingAs($admin);

        $product = $this->product();
        $rule = DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Diskon Grosir',
            'condition_type'  => 'min_quantity',
            'condition_value' => 10,
            'discount_type'   => 'fixed',
            'discount_value'  => 5000,
            'is_active'       => true,
        ]);

        $order = Order::create([
            'order_number'   => 'ORD-TEST-001',
            'user_id'        => $buyer->id,
            'status'         => 'belum_bayar',
            'is_processed'   => false,
            'subtotal'       => 100000,
            'discount_total' => 5000,
            'shipping_cost'  => 10000,
            'grand_total'    => 105000,
            'expires_at'     => now()->addDay(),
        ]);

        app(DiscountService::class)->recordUsage($rule->id, $order->id, $buyer->id, 5000);

        $res = $this->getJson("/api/admin/discount-rules/{$rule->id}/usage-logs");
        $res->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure(['data' => ['data' => [['id', 'discount_amount', 'user', 'order']]]]);

        $this->assertDatabaseHas('discount_usage_logs', [
            'discount_rule_id' => $rule->id,
            'order_id'         => $order->id,
            'user_id'          => $buyer->id,
            'discount_amount'  => '5000.00',
        ]);
    }
}
