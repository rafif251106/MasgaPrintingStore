<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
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
