<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCustomerTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_search_customers_with_transaction_summaries(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $customer = User::factory()->create([
            'name' => 'Dewi Pelanggan',
            'email' => 'dewi@example.test',
            'phone' => '081234567890',
        ]);
        $this->createOrder($customer, 'selesai', 'ORD-DEWI-1', 50000);
        $this->createOrder($customer, 'batal', 'ORD-DEWI-2', 20000);
        User::factory()->create(['name' => 'Tidak Pernah Pesan']);

        $this->getJson('/api/admin/customers?search=081234567890&per_page=1')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.per_page', 1)
            ->assertJsonPath('data.data.0.id', $customer->id)
            ->assertJsonPath('data.data.0.orders_count', 2)
            ->assertJsonPath('data.data.0.total_spent', 50000)
            ->assertJsonPath('data.data.0.name', 'Dewi Pelanggan');

    }

    public function test_admin_can_view_customer_transaction_history_with_pagination(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'penjual']));
        $customer = User::factory()->create(['role' => 'pembeli']);
        $this->createOrder($customer, 'selesai', 'ORD-HISTORY-1', 30000);
        $latest = $this->createOrder($customer, 'belum_bayar', 'ORD-HISTORY-2', 15000);

        $this->getJson("/api/admin/customers/{$customer->id}?per_page=1")
            ->assertOk()
            ->assertJsonPath('data.customer.id', $customer->id)
            ->assertJsonPath('data.customer.orders_count', 2)
            ->assertJsonPath('data.customer.total_spent', 30000)
            ->assertJsonPath('data.orders.total', 2)
            ->assertJsonPath('data.orders.per_page', 1)
            ->assertJsonPath('data.orders.data.0.id', $latest->id)
            ->assertJsonStructure(['data' => ['orders' => ['data' => [['items', 'status_logs']], 'current_page', 'last_page']]]);
    }

    public function test_customer_endpoints_require_admin_access(): void
    {
        $customer = User::factory()->create(['role' => 'pembeli']);

        $this->getJson('/api/admin/customers')->assertUnauthorized();

        Sanctum::actingAs($customer);
        $this->getJson('/api/admin/customers')->assertForbidden();
        $this->getJson("/api/admin/customers/{$customer->id}")->assertForbidden();
        $this->getJson('/api/admin/customers/999999')->assertForbidden();
    }

    private function createOrder(User $customer, string $status, string $number, int $amount): Order
    {
        return Order::create([
            'order_number' => $number,
            'user_id' => $customer->id,
            'status' => $status,
            'subtotal' => $amount,
            'shipping_cost' => 0,
            'grand_total' => $amount,
        ]);
    }
}
