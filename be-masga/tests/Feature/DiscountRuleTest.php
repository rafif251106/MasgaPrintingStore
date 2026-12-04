<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Address;
use App\Models\Category;
use App\Models\DiscountRule;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\DiscountService;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;
use Mockery;

class DiscountRuleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $midtrans = Mockery::mock(MidtransService::class);
        $midtrans->shouldReceive('createSnapTransaction')->andReturn([
            'success' => true,
            'snap_token' => 'sandbox-snap-token',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/sandbox-snap-token',
        ]);
        $midtrans->shouldReceive('chargeCoreTransaction')->andReturn([
            'success' => true,
            'transaction_id' => 'test-transaction-id',
            'transaction_status' => 'pending',
            'payment_type' => 'qris',
            'qr_string' => 'test-qr-string',
        ]);
        $this->app->instance(MidtransService::class, $midtrans);
    }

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
        $category = Category::create(['name' => 'Stiker Label', 'slug' => 'stiker-label']);

        return Product::create([
            'category_id'         => $category->id,
            'name'                => 'Stiker Kromo A3',
            'description'         => 'Stiker cetak kromo lembaran',
            'image_url'           => 'https://example.com/kromo.jpg',
            'low_stock_threshold' => 5,
            'is_active'           => true,
        ]);
    }

    private function variant(Product $product, array $overrides = []): ProductVariant
    {
        return ProductVariant::create(array_merge([
            'product_id'  => $product->id,
            'size_label'  => 'A3+',
            'width_mm'    => 320,
            'height_mm'   => 480,
            'weight_gram' => 50,
            'price'       => 20000,
            'cost_price'  => 12000,
            'stock'       => 100,
            'is_active'   => true,
        ], $overrides));
    }

    public function test_guest_cannot_access_admin_discount_rules(): void
    {
        $product = $this->product();
        $this->getJson("/api/admin/products/{$product->id}/discount-rules")->assertStatus(401);
    }

    public function test_buyer_cannot_access_admin_discount_rules(): void
    {
        Sanctum::actingAs($this->buyer());
        $product = $this->product();

        $this->getJson("/api/admin/products/{$product->id}/discount-rules")
            ->assertStatus(403)
            ->assertJsonPath('status', 'error');
    }

    public function test_admin_can_list_and_create_discount_rules(): void
    {
        Sanctum::actingAs($this->admin());
        $product = $this->product();

        // 1. Create discount rule
        $response = $this->postJson("/api/admin/products/{$product->id}/discount-rules", [
            'name'            => 'Grosir Min 10 Pcs Diskon 10%',
            'condition_type'  => 'min_quantity',
            'condition_value' => 10,
            'discount_type'   => 'percentage',
            'discount_value'  => 10.0,
            'is_active'       => true,
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.name', 'Grosir Min 10 Pcs Diskon 10%')
            ->assertJsonPath('data.condition_type', 'min_quantity')
            ->assertJsonPath('data.condition_value', 10)
            ->assertJsonPath('data.discount_type', 'percentage')
            ->assertJsonPath('data.discount_value', 10);

        // 2. List rules
        $listResponse = $this->getJson("/api/admin/products/{$product->id}/discount-rules");
        $listResponse->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(1, 'data');
    }

    public function test_cannot_create_percentage_discount_greater_than_100(): void
    {
        Sanctum::actingAs($this->admin());
        $product = $this->product();

        $response = $this->postJson("/api/admin/products/{$product->id}/discount-rules", [
            'name'            => 'Diskon Invalid 150%',
            'condition_type'  => 'min_quantity',
            'condition_value' => 5,
            'discount_type'   => 'percentage',
            'discount_value'  => 150,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['discount_value']);
    }

    public function test_admin_can_update_and_delete_discount_rule(): void
    {
        Sanctum::actingAs($this->admin());
        $product = $this->product();

        $rule = DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Promo Awal',
            'condition_type'  => 'min_quantity',
            'condition_value' => 5,
            'discount_type'   => 'percentage',
            'discount_value'  => 5.0,
            'is_active'       => true,
        ]);

        // Update
        $this->putJson("/api/admin/discount-rules/{$rule->id}", [
            'name'           => 'Promo Diperbarui',
            'discount_value' => 15.0,
        ])->assertStatus(200)
            ->assertJsonPath('data.name', 'Promo Diperbarui')
            ->assertJsonPath('data.discount_value', 15);

        // Toggle active
        $this->patchJson("/api/admin/discount-rules/{$rule->id}/toggle-active")
            ->assertStatus(200)
            ->assertJsonPath('data.is_active', false);

        // Delete
        $this->deleteJson("/api/admin/discount-rules/{$rule->id}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('discount_rules', ['id' => $rule->id]);
    }

    public function test_discount_service_calculates_automatic_discount_and_best_price(): void
    {
        $product = $this->product();
        $variant = $this->variant($product, ['price' => 10000]);

        // Rule 1: Min 10 pcs -> 10% (10 * 10.000 = 100.000 -> diskon 10.000)
        DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Grosir 10 Pcs',
            'condition_type'  => 'min_quantity',
            'condition_value' => 10,
            'discount_type'   => 'percentage',
            'discount_value'  => 10.0,
            'is_active'       => true,
        ]);

        // Rule 2: Min belanja Rp 80.000 -> Potongan flat Rp 15.000 (Lebih untung bagi pembeli!)
        DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Hemat Belanja Rp 80rb',
            'condition_type'  => 'min_order_amount',
            'condition_value' => 80000,
            'discount_type'   => 'fixed',
            'discount_value'  => 15000,
            'is_active'       => true,
        ]);

        $service = app(DiscountService::class);

        // Jika beli 5 pcs (subtotal 50.000) -> belum memenuhi syarat kedua rule
        $calcUnder = $service->calculateForVariant($variant, 5);
        $this->assertFalse($calcUnder['has_discount']);
        $this->assertEquals(0, $calcUnder['discount_amount']);
        $this->assertEquals(50000, $calcUnder['final_subtotal']);

        // Jika beli 10 pcs (subtotal 100.000) -> memenuhi Rule 1 (hemat 10rb) & Rule 2 (hemat 15rb)
        // Best-Price Engine harus otomatis memilih Rule 2 (penghematan terbesar: 15rb)
        $calcBest = $service->calculateForVariant($variant, 10);
        $this->assertTrue($calcBest['has_discount']);
        $this->assertEquals(15000, $calcBest['discount_amount']);
        $this->assertEquals(85000, $calcBest['final_subtotal']);
        $this->assertEquals('Hemat Belanja Rp 80rb', $calcBest['applied_rule']['name']);
    }

    public function test_cart_index_returns_automatic_discount(): void
    {
        $buyer = $this->buyer();
        Sanctum::actingAs($buyer);

        $product = $this->product();
        $variant = $this->variant($product, ['price' => 20000]);

        DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Diskon 20% Min Beli 5',
            'condition_type'  => 'min_quantity',
            'condition_value' => 5,
            'discount_type'   => 'percentage',
            'discount_value'  => 20.0,
            'is_active'       => true,
        ]);

        $cart = Cart::create(['user_id' => $buyer->id]);
        CartItem::create([
            'cart_id'     => $cart->id,
            'variant_id'  => $variant->id,
            'design_type' => 'custom',
            'quantity'    => 5,
        ]);

        $response = $this->getJson('/api/cart');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('summary.subtotal', 100000)
            ->assertJsonPath('summary.discount_total', 20000)
            ->assertJsonPath('summary.grand_total', 80000)
            ->assertJsonPath('summary.has_discount', true)
            ->assertJsonPath('data.0.pricing.has_discount', true)
            ->assertJsonPath('data.0.pricing.discount_amount', 20000);
    }

    public function test_checkout_creates_order_with_automatic_discount_deducted(): void
    {
        $buyer = $this->buyer();
        Sanctum::actingAs($buyer);
        $address = Address::create([
            'user_id' => $buyer->id,
            'label' => 'Rumah',
            'recipient_name' => 'Budi Pembeli',
            'phone' => '081234567890',
            'province' => 'Jawa Barat',
            'city' => 'Bandung',
            'district' => 'Coblong',
            'sub_district' => 'Dago',
            'postal_code' => '40115',
            'full_address' => 'Jl. Merdeka No. 10',
            'is_default' => true,
        ]);

        $product = $this->product();
        $variant = $this->variant($product, ['price' => 25000, 'weight_gram' => 100]);

        DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Potongan Rp 10.000 Min Beli 2',
            'condition_type'  => 'min_quantity',
            'condition_value' => 2,
            'discount_type'   => 'fixed',
            'discount_value'  => 10000,
            'is_active'       => true,
        ]);

        $cart = Cart::create(['user_id' => $buyer->id]);
        CartItem::create([
            'cart_id'     => $cart->id,
            'variant_id'  => $variant->id,
            'design_type' => 'custom',
            'quantity'    => 2,
        ]);

        // Grand total includes shipping after applying the product discount.
        $response = $this->postJson('/api/checkout', [
            'address_id'       => $address->id,
            'recipient_name'   => 'Budi Pembeli',
            'recipient_phone'  => '081234567890',
            'shipping_address' => 'Jl. Merdeka No. 10',
            'city'             => 'Bandung',
            'province'         => 'Jawa Barat',
            'postal_code'      => '40115',
            'courier'          => 'jne',
            'service'          => 'REG',
            'payment_method'   => 'qris',
        ]);

        $response->assertStatus(201);

        $order = Order::where('user_id', $buyer->id)->latest()->first();
        $this->assertNotNull($order);
        $this->assertEquals(50000, (float) $order->subtotal);
        $this->assertEquals(10000, (float) $order->discount_total);
        $this->assertEquals(
            40000 + (float) $order->shipping_cost,
            (float) $order->grand_total
        );

        // Verify order item has item-level discount amount
        $orderItem = $order->items()->first();
        $this->assertEquals(10000, (float) $orderItem->discount_amount);
        $this->assertEquals(40000, (float) $orderItem->subtotal);
    }
}
