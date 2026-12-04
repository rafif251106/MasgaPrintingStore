<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Shipment;
use App\Models\User;
use App\Services\OrderNotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderStatusHistoryTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_status_update_is_saved_with_actor_and_timestamps(): void
    {
        $admin = User::factory()->create(['role' => 'penjual']);
        $buyer = User::factory()->create(['role' => 'pembeli']);
        Sanctum::actingAs($admin);

        $order = $this->createOrder($buyer, 'paid');

        $this->patchJson("/api/admin/orders/{$order->id}/status", [
            'status' => 'dikemas',
            'note' => 'Mulai proses cetak.',
        ])->assertOk()
            ->assertJsonPath('data.status', 'dikemas')
            ->assertJsonPath('data.status_logs.0.old_status', 'paid')
            ->assertJsonPath('data.status_logs.0.new_status', 'dikemas');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'dikemas',
        ]);
        $this->assertDatabaseHas('order_status_logs', [
            'order_id' => $order->id,
            'changed_by' => $admin->id,
            'changed_by_type' => 'penjual',
            'old_status' => 'paid',
            'new_status' => 'dikemas',
            'note' => 'Mulai proses cetak.',
        ]);
    }

    public function test_status_progression_updates_shipment_and_completion_times(): void
    {
        $admin = User::factory()->create(['role' => 'penjual']);
        $buyer = User::factory()->create(['role' => 'pembeli']);
        Sanctum::actingAs($admin);
        $order = $this->createOrder($buyer, 'dikemas');
        Shipment::create([
            'order_id' => $order->id,
            'recipient_name' => $buyer->name,
            'recipient_phone' => '08123456789',
            'shipping_address' => 'Jl. Uji No. 1',
            'city' => 'Bandung',
            'province' => 'Jawa Barat',
            'postal_code' => '40111',
            'courier' => 'JNE',
            'service' => 'REG',
            'total_weight_gram' => 100,
            'package_length_cm' => 10,
            'package_width_cm' => 10,
            'package_height_cm' => 5,
        ]);

        $this->patchJson("/api/admin/orders/{$order->id}/status", [
            'status' => 'dikirim',
            'tracking_number' => 'JNE12345678',
        ])->assertOk();
        $this->assertNotNull($order->fresh()->shipped_at);

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'selesai'])->assertOk();
        $this->assertNotNull($order->fresh()->completed_at);
        $this->assertDatabaseCount('order_status_logs', 2);
    }

    public function test_admin_cannot_skip_or_reverse_status_transitions(): void
    {
        $admin = User::factory()->create(['role' => 'penjual']);
        $buyer = User::factory()->create(['role' => 'pembeli']);
        Sanctum::actingAs($admin);
        $order = $this->createOrder($buyer, 'paid');

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'dikirim'])
            ->assertStatus(422);

        $this->assertDatabaseCount('order_status_logs', 0);
        $this->assertDatabaseHas('orders', ['id' => $order->id, 'status' => 'paid']);
    }

    public function test_buyer_can_confirm_a_shipped_order_as_complete(): void
    {
        $buyer = User::factory()->create(['role' => 'pembeli']);
        Sanctum::actingAs($buyer);
        $order = $this->createOrder($buyer, 'dikirim');

        $notifications = $this->mock(OrderNotificationService::class);
        $notifications->shouldReceive('sendOrderStatusChanged')->once()
            ->withArgs(fn (Order $updatedOrder, string $status) => $updatedOrder->id === $order->id && $status === 'selesai');

        $this->postJson("/api/checkout/{$order->id}/complete")
            ->assertOk()
            ->assertJsonPath('data.status', 'selesai')
            ->assertJsonPath('data.status_logs.0.old_status', 'dikirim')
            ->assertJsonPath('data.status_logs.0.new_status', 'selesai');

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'status' => 'selesai',
        ]);
        $this->assertNotNull($order->fresh()->completed_at);
        $this->assertDatabaseHas('order_status_logs', [
            'order_id' => $order->id,
            'changed_by' => $buyer->id,
            'changed_by_type' => 'pembeli',
            'old_status' => 'dikirim',
            'new_status' => 'selesai',
        ]);
    }

    public function test_buyer_cannot_confirm_another_buyers_order_or_an_order_not_shipped(): void
    {
        $buyer = User::factory()->create(['role' => 'pembeli']);
        $otherBuyer = User::factory()->create(['role' => 'pembeli']);
        Sanctum::actingAs($buyer);
        $otherBuyersOrder = $this->createOrder($otherBuyer, 'dikirim');
        $unshippedOrder = $this->createOrder($buyer, 'dikemas');

        $this->postJson("/api/checkout/{$otherBuyersOrder->id}/complete")->assertStatus(422);
        $this->postJson("/api/checkout/{$unshippedOrder->id}/complete")->assertStatus(422);

        $this->assertDatabaseHas('orders', ['id' => $otherBuyersOrder->id, 'status' => 'dikirim']);
        $this->assertDatabaseHas('orders', ['id' => $unshippedOrder->id, 'status' => 'dikemas']);
        $this->assertDatabaseCount('order_status_logs', 0);
    }

    private function createOrder(User $buyer, string $status): Order
    {
        return Order::create([
            'order_number' => 'ORD-' . strtoupper(fake()->bothify('????##')),
            'user_id' => $buyer->id,
            'status' => $status,
            'subtotal' => 25000,
            'shipping_cost' => 10000,
            'grand_total' => 35000,
        ]);
    }
}
