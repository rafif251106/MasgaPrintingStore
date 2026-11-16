<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DiscountRule;
use App\Models\DiscountUsageLog;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Shipment;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\DiscountService;
use App\Services\OrderCancellationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AutoCancelOrderTest extends TestCase
{
    use RefreshDatabase;

    private function buyer(): User
    {
        return User::factory()->create(['role' => 'pembeli']);
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => 'penjual']);
    }

    private function createOrder(User $user, array $attributes = []): Order
    {
        $order = Order::create(array_merge([
            'order_number'   => 'ORD-' . strtoupper(fake()->bothify('????##')),
            'user_id'        => $user->id,
            'status'         => 'belum_bayar',
            'is_processed'   => false,
            'note'           => 'Pesanan uji auto-cancel',
            'subtotal'       => 50000,
            'discount_total' => 0,
            'shipping_cost'  => 10000,
            'grand_total'    => 60000,
            'expires_at'     => Carbon::now()->addHours(24),
        ], $attributes));

        Payment::create([
            'order_id'    => $order->id,
            'method'      => 'qris',
            'amount'      => $order->grand_total,
            'status'      => 'pending',
            'gateway_ref' => 'PAY-' . strtoupper(fake()->bothify('????##')),
            'expires_at'  => $order->expires_at,
            'created_at'  => Carbon::now(),
        ]);

        return $order;
    }

    public function test_expired_unpaid_order_is_auto_cancelled_by_service(): void
    {
        $buyer = $this->buyer();
        $order = $this->createOrder($buyer, [
            'expires_at' => Carbon::now()->subMinutes(10),
        ]);

        $service = app(OrderCancellationService::class);
        $result = $service->cancelIfExpired($order);

        $this->assertTrue($result);
        $order->refresh();

        $this->assertEquals('batal', $order->status);
        $this->assertEquals('sistem', $order->cancelled_by);
        $this->assertNotNull($order->cancelled_at);

        $payment = $order->payment;
        $this->assertEquals('expired', $payment->status);

        $this->assertDatabaseHas('order_status_logs', [
            'order_id'        => $order->id,
            'changed_by_type' => 'sistem',
            'old_status'      => 'belum_bayar',
            'new_status'      => 'batal',
        ]);
    }

    public function test_active_unpaid_order_is_not_auto_cancelled(): void
    {
        $buyer = $this->buyer();
        $order = $this->createOrder($buyer, [
            'expires_at' => Carbon::now()->addHours(12),
        ]);

        $service = app(OrderCancellationService::class);
        $result = $service->cancelIfExpired($order);

        $this->assertFalse($result);
        $order->refresh();

        $this->assertEquals('belum_bayar', $order->status);
        $this->assertNull($order->cancelled_by);
    }

    public function test_paid_order_is_never_auto_cancelled(): void
    {
        $buyer = $this->buyer();
        $order = $this->createOrder($buyer, [
            'status'     => 'paid',
            'paid_at'    => Carbon::now()->subHours(2),
            'expires_at' => Carbon::now()->subHour(),
        ]);

        $service = app(OrderCancellationService::class);
        $result = $service->cancelIfExpired($order);

        $this->assertFalse($result);
        $order->refresh();

        $this->assertEquals('paid', $order->status);
    }

    public function test_artisan_command_cancels_all_expired_orders(): void
    {
        $buyer = $this->buyer();

        // 3 pesanan kedaluwarsa
        $expired1 = $this->createOrder($buyer, ['expires_at' => Carbon::now()->subHours(5)]);
        $expired2 = $this->createOrder($buyer, ['expires_at' => Carbon::now()->subMinutes(30)]);
        $expired3 = $this->createOrder($buyer, ['expires_at' => Carbon::now()->subDay()]);

        // 1 pesanan masih aktif
        $activeOrder = $this->createOrder($buyer, ['expires_at' => Carbon::now()->addHours(10)]);

        // 1 pesanan sudah dibayar
        $paidOrder = $this->createOrder($buyer, [
            'status'     => 'paid',
            'expires_at' => Carbon::now()->subHours(2),
        ]);

        $exitCode = Artisan::call('orders:cancel-expired', ['--limit' => 50]);
        $this->assertEquals(0, $exitCode);

        $this->assertEquals('batal', $expired1->fresh()->status);
        $this->assertEquals('sistem', $expired1->fresh()->cancelled_by);
        $this->assertEquals('batal', $expired2->fresh()->status);
        $this->assertEquals('batal', $expired3->fresh()->status);

        $this->assertEquals('belum_bayar', $activeOrder->fresh()->status);
        $this->assertEquals('paid', $paidOrder->fresh()->status);
    }

    public function test_buyer_can_cancel_their_own_unpaid_order(): void
    {
        $buyer = $this->buyer();
        Sanctum::actingAs($buyer);

        $order = $this->createOrder($buyer);

        $response = $this->postJson("/api/checkout/{$order->id}/cancel", [
            'reason' => 'Ingin mengubah varian ukuran stiker',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.status', 'batal')
            ->assertJsonPath('data.cancelled_by', 'pembeli');

        $this->assertEquals('batal', $order->fresh()->status);
        $this->assertEquals('pembeli', $order->fresh()->cancelled_by);
        $this->assertEquals('expired', $order->payment->fresh()->status);
    }

    public function test_buyer_cannot_cancel_other_users_order(): void
    {
        $buyer1 = $this->buyer();
        $buyer2 = $this->buyer();

        Sanctum::actingAs($buyer1);
        $orderBuyer2 = $this->createOrder($buyer2);

        $response = $this->postJson("/api/checkout/{$orderBuyer2->id}/cancel", [
            'reason' => 'Mencoba membatalkan pesanan orang lain',
        ]);

        $response->assertStatus(404);
        $this->assertEquals('belum_bayar', $orderBuyer2->fresh()->status);
    }

    public function test_buyer_cannot_cancel_already_paid_order(): void
    {
        $buyer = $this->buyer();
        Sanctum::actingAs($buyer);

        $order = $this->createOrder($buyer, [
            'status'  => 'paid',
            'paid_at' => Carbon::now(),
        ]);

        $response = $this->postJson("/api/checkout/{$order->id}/cancel", [
            'reason' => 'Mau batal',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('status', 'error');
    }

    public function test_lazy_expiry_evaluation_on_checkout_detail(): void
    {
        $buyer = $this->buyer();
        Sanctum::actingAs($buyer);

        $order = $this->createOrder($buyer, [
            'expires_at' => Carbon::now()->subMinutes(5),
        ]);

        $response = $this->getJson("/api/checkout/{$order->id}");

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.status', 'batal')
            ->assertJsonPath('data.cancelled_by', 'sistem');

        $this->assertEquals('batal', $order->fresh()->status);
    }

    public function test_lazy_expiry_evaluation_on_checkout_list(): void
    {
        $buyer = $this->buyer();
        Sanctum::actingAs($buyer);

        $expired = $this->createOrder($buyer, ['expires_at' => Carbon::now()->subMinutes(10)]);
        $active  = $this->createOrder($buyer, ['expires_at' => Carbon::now()->addHours(5)]);

        $response = $this->getJson('/api/checkout');

        $response->assertStatus(200);
        $this->assertEquals('batal', $expired->fresh()->status);
        $this->assertEquals('belum_bayar', $active->fresh()->status);
    }

    public function test_admin_can_sweep_cancel_expired_orders_via_api(): void
    {
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        $buyer = $this->buyer();
        $expired = $this->createOrder($buyer, ['expires_at' => Carbon::now()->subMinutes(20)]);

        $response = $this->postJson('/api/admin/orders/cancel-expired', [
            'limit' => 100,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.total_cancelled', 1);

        $this->assertEquals('batal', $expired->fresh()->status);
        $this->assertEquals('sistem', $expired->fresh()->cancelled_by);
    }

    public function test_admin_can_view_auto_cancel_stats(): void
    {
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        $buyer = $this->buyer();
        $this->createOrder($buyer, ['expires_at' => Carbon::now()->subMinutes(10)]);
        $this->createOrder($buyer, ['expires_at' => Carbon::now()->addHours(10)]);

        $response = $this->getJson('/api/admin/orders/auto-cancel-stats');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure([
                'data' => [
                    'auto_cancel_hours',
                    'total_unpaid',
                    'expired_pending_cancel',
                    'total_auto_cancelled',
                    'total_buyer_cancelled',
                ],
            ]);
    }

    public function test_admin_can_manually_cancel_order_with_reason(): void
    {
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        $buyer = $this->buyer();
        $order = $this->createOrder($buyer);

        $response = $this->postJson("/api/admin/orders/{$order->id}/cancel", [
            'reason' => 'Stok bahan baku rusak atau tidak tersedia',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.status', 'batal')
            ->assertJsonPath('data.cancelled_by', 'penjual');

        $this->assertEquals('batal', $order->fresh()->status);
        $this->assertEquals('penjual', $order->fresh()->cancelled_by);

        $this->assertDatabaseHas('order_status_logs', [
            'order_id'        => $order->id,
            'changed_by'      => $admin->id,
            'changed_by_type' => 'penjual',
            'new_status'      => 'batal',
        ]);
    }

    public function test_admin_can_get_and_update_auto_cancel_setting(): void
    {
        $admin = $this->admin();
        Sanctum::actingAs($admin);

        // Get default
        $this->getJson('/api/admin/store-settings/auto-cancel')
            ->assertStatus(200)
            ->assertJsonPath('data.auto_cancel_hours', 24);

        // Update to 12 hours
        $this->putJson('/api/admin/store-settings/auto-cancel', [
            'auto_cancel_hours' => 12,
        ])->assertStatus(200)
          ->assertJsonPath('data.auto_cancel_hours', 12);

        $this->assertEquals(12, StoreSetting::first()->auto_cancel_hours);
    }

    public function test_discount_quota_is_reverted_when_order_is_auto_cancelled(): void
    {
        $buyer = $this->buyer();

        $category = Category::create(['name' => 'Stiker Promo', 'slug' => 'stiker-promo']);
        $product = Product::create([
            'category_id'         => $category->id,
            'name'                => 'Stiker Promo Flash',
            'description'         => 'Stiker promo',
            'image_url'           => 'https://example.com/promo.jpg',
            'low_stock_threshold' => 5,
            'is_active'           => true,
        ]);

        $rule = DiscountRule::create([
            'product_id'      => $product->id,
            'name'            => 'Flash Sale 10%',
            'condition_type'  => 'min_quantity',
            'condition_value' => 1,
            'discount_type'   => 'percentage',
            'discount_value'  => 10,
            'is_active'       => true,
            'max_uses'        => 5,
            'used_count'      => 1,
        ]);

        $order = $this->createOrder($buyer, [
            'expires_at' => Carbon::now()->subMinutes(10),
        ]);

        DiscountUsageLog::create([
            'discount_rule_id' => $rule->id,
            'order_id'         => $order->id,
            'user_id'          => $buyer->id,
            'discount_amount'  => 5000,
            'applied_at'       => Carbon::now()->subHour(),
        ]);

        $service = app(OrderCancellationService::class);
        $service->cancelIfExpired($order);

        $this->assertEquals(0, $rule->fresh()->used_count);
        $this->assertDatabaseMissing('discount_usage_logs', [
            'order_id' => $order->id,
        ]);
    }
}
