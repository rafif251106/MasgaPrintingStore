<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminSalesDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_sales_dashboard_returns_summary_daily_trend_and_top_products(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $buyer = User::factory()->create(['role' => 'pembeli']);
        $order = $this->createOrder($buyer, 'ORD-SALES-1', '2026-11-10 10:00:00', 50000);
        OrderItem::create([
            'order_id' => $order->id,
            'variant_id' => $this->variantId(),
            'product_name' => 'Stiker Vinyl',
            'size_label' => 'A4',
            'design_type' => 'custom',
            'quantity' => 2,
            'unit_price' => 25000,
            'unit_cost' => 10000,
            'discount_amount' => 0,
            'subtotal' => 50000,
        ]);
        $this->createOrder($buyer, 'ORD-SALES-2', '2026-11-10 12:00:00', 30000);
        $this->createOrder($buyer, 'ORD-UNPAID', null, 70000, 'belum_bayar');
        $this->createOrder($buyer, 'ORD-OUTSIDE', '2026-11-12 12:00:00', 90000);

        $this->getJson('/api/admin/dashboard/sales?date_from=2026-11-10&date_to=2026-11-11')
            ->assertOk()
            ->assertJsonPath('data.period.date_from', '2026-11-10')
            ->assertJsonPath('data.period.date_to', '2026-11-11')
            ->assertJsonPath('data.summary.total_revenue', 80000)
            ->assertJsonPath('data.summary.total_orders', 2)
            ->assertJsonPath('data.daily_sales.0.orders', 2)
            ->assertJsonPath('data.daily_sales.0.revenue', 80000)
            ->assertJsonPath('data.daily_sales.1.revenue', 0)
            ->assertJsonPath('data.top_products.0.product_name', 'Stiker Vinyl')
            ->assertJsonPath('data.top_products.0.quantity_sold', 2);
    }

    public function test_sales_dashboard_requires_admin_and_valid_date_range(): void
    {
        $this->getJson('/api/admin/dashboard/sales')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => 'pembeli']));
        $this->getJson('/api/admin/dashboard/sales')->assertForbidden();

        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $this->getJson('/api/admin/dashboard/sales?date_from=2026-11-12&date_to=2026-11-10')
            ->assertUnprocessable()
            ->assertJsonValidationErrors('date_to');
    }

    private function createOrder(User $buyer, string $number, ?string $paidAt, int $total, string $status = 'paid'): Order
    {
        return Order::create([
            'order_number' => $number,
            'user_id' => $buyer->id,
            'status' => $status,
            'subtotal' => $total,
            'shipping_cost' => 0,
            'grand_total' => $total,
            'paid_at' => $paidAt,
        ]);
    }

    private function variantId(): int
    {
        return \App\Models\ProductVariant::create([
            'product_id' => \App\Models\Product::create([
                'category_id' => \App\Models\Category::create(['name' => 'Kategori', 'slug' => 'kategori'])->id,
                'name' => 'Stiker Vinyl',
                'is_active' => true,
            ])->id,
            'size_label' => 'A4',
            'width_mm' => 210,
            'height_mm' => 297,
            'weight_gram' => 100,
            'price' => 25000,
            'cost_price' => 10000,
            'stock' => 10,
            'is_active' => true,
        ])->id;
    }
}
