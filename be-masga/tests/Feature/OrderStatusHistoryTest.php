<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\User;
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

        $this->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'dikirim'])->assertOk();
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
