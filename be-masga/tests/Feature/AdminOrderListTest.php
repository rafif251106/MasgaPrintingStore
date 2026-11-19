<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\User;
use App\Models\Category;
use App\Models\DesignFile;
use App\Models\DesignTemplate;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOrderListTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_order_list_returns_status_counts_and_paginated_orders(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $buyer = User::factory()->create(['role' => 'pembeli']);
        $this->createOrder($buyer, 'paid');
        $latestPaidOrder = $this->createOrder($buyer, 'paid');
        $this->createOrder($buyer, 'dikirim');

        $this->getJson('/api/admin/orders?status=paid&per_page=1')
            ->assertOk()
            ->assertJsonPath('meta.active_status', 'paid')
            ->assertJsonPath('meta.status_counts.semua', 3)
            ->assertJsonPath('meta.status_counts.paid', 2)
            ->assertJsonPath('meta.status_counts.dikirim', 1)
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.per_page', 1)
            ->assertJsonPath('data.data.0.id', $latestPaidOrder->id)
            ->assertJsonStructure(['data' => ['data' => [['status_logs']], 'current_page', 'last_page']]);
    }

    public function test_admin_order_list_searches_order_number_case_and_validates_status(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $buyer = User::factory()->create(['role' => 'pembeli']);
        $match = $this->createOrder($buyer, 'dikemas', 'ORD-SEARCH-ME');
        $this->createOrder($buyer, 'dikemas', 'ORD-DIFFERENT');

        $this->getJson('/api/admin/orders?search=SEARCH-ME')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.data.0.id', $match->id);

        $this->getJson('/api/admin/orders?status=unknown')->assertUnprocessable()->assertJsonValidationErrors('status');
    }

    public function test_buyer_cannot_access_admin_order_list(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'pembeli']));

        $this->getJson('/api/admin/orders')->assertForbidden();
    }

    public function test_admin_order_list_includes_persisted_design_file_and_template_data(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $buyer = User::factory()->create(['role' => 'pembeli']);
        $order = $this->createOrder($buyer, 'dikemas');

        $category = Category::create(['name' => 'Stiker', 'slug' => 'stiker']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Stiker Custom',
            'is_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'size_label' => 'A4',
            'width_mm' => 210,
            'height_mm' => 297,
            'weight_gram' => 100,
            'price' => 25000,
            'cost_price' => 10000,
            'stock' => 10,
            'is_active' => true,
        ]);
        $file = DesignFile::create([
            'user_id' => $buyer->id,
            'original_name' => 'desain-final.pdf',
            'file_path' => 'https://cdn.example.test/desain-final.pdf',
            'file_type' => 'pdf',
            'file_size_kb' => 100,
            'uploaded_at' => now(),
        ]);
        $template = DesignTemplate::create([
            'product_id' => $product->id,
            'name' => 'Template Logo',
            'image_url' => 'https://cdn.example.test/template.png',
            'is_active' => true,
        ]);
        OrderItem::create([
            'order_id' => $order->id,
            'variant_id' => $variant->id,
            'design_file_id' => $file->id,
            'design_template_id' => $template->id,
            'product_name' => 'Stiker Custom',
            'size_label' => 'A4',
            'design_type' => 'custom',
            'quantity' => 1,
            'unit_price' => 25000,
            'unit_cost' => 10000,
            'discount_amount' => 0,
            'subtotal' => 25000,
        ]);

        $this->getJson('/api/admin/orders?status=dikemas')
            ->assertOk()
            ->assertJsonPath('data.data.0.items.0.design_file.original_name', 'desain-final.pdf')
            ->assertJsonPath('data.data.0.items.0.design_file.file_path', 'https://cdn.example.test/desain-final.pdf')
            ->assertJsonPath('data.data.0.items.0.design_template.name', 'Template Logo');
    }

    private function createOrder(User $buyer, string $status, ?string $orderNumber = null): Order
    {
        return Order::create([
            'order_number' => $orderNumber ?? 'ORD-' . strtoupper(fake()->bothify('????##')),
            'user_id' => $buyer->id,
            'status' => $status,
            'subtotal' => 25000,
            'shipping_cost' => 10000,
            'grand_total' => 35000,
        ]);
    }
}
