<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderHistoryTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['role' => 'pembeli']);
        $this->token = $this->user->createToken('test-token')->plainTextToken;
    }

    public function test_user_can_list_only_their_own_order_history(): void
    {
        $ownOrder = $this->createOrder($this->user, 'ORD-OWN-001');
        $this->createOrder(User::factory()->create(), 'ORD-OTHER-001');

        $this->withToken($this->token)
            ->getJson('/api/orders')
            ->assertOk()
            ->assertJson(['status' => 'success'])
            ->assertJsonPath('data.data.0.id', $ownOrder->id)
            ->assertJsonCount(1, 'data.data')
            ->assertJsonStructure([
                'data' => ['data', 'current_page', 'last_page', 'per_page', 'total', 'links'],
            ]);
    }

    public function test_user_can_filter_history_by_status_and_search_order_number(): void
    {
        $match = $this->createOrder($this->user, 'ORD-SEARCH-123', 'paid');
        $this->createOrder($this->user, 'ORD-SEARCH-456', 'belum_bayar');
        $this->createOrder($this->user, 'ORD-OTHER-123', 'paid');

        $this->withToken($this->token)
            ->getJson('/api/orders?status=paid&search=SEARCH-123')
            ->assertOk()
            ->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.data.0.id', $match->id);
    }

    public function test_user_can_choose_page_size_and_page(): void
    {
        $this->createOrder($this->user, 'ORD-PAGE-001');
        $this->createOrder($this->user, 'ORD-PAGE-002');
        $this->createOrder($this->user, 'ORD-PAGE-003');

        $this->withToken($this->token)
            ->getJson('/api/orders?per_page=2&page=2')
            ->assertOk()
            ->assertJsonCount(1, 'data.data')
            ->assertJsonPath('data.current_page', 2)
            ->assertJsonPath('data.per_page', 2)
            ->assertJsonPath('data.total', 3);
    }

    public function test_order_history_requires_authentication(): void
    {
        $this->getJson('/api/orders')->assertUnauthorized();
    }

    public function test_order_history_validates_filters(): void
    {
        $this->withToken($this->token)
            ->getJson('/api/orders?status=not-a-status&per_page=101')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status', 'per_page']);
    }

    private function createOrder(User $user, string $orderNumber, string $status = 'belum_bayar'): Order
    {
        return Order::create([
            'order_number' => $orderNumber,
            'user_id' => $user->id,
            'status' => $status,
            'subtotal' => 25000,
            'shipping_cost' => 10000,
            'grand_total' => 35000,
            'expires_at' => now()->addDay(),
        ]);
    }
}
