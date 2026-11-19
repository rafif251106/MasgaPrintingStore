<?php

namespace Tests\Feature;

use App\Jobs\SendOrderEmailJob;
use App\Mail\AdminNewOrderMail;
use App\Mail\OrderCancelledMail;
use App\Mail\OrderCreatedMail;
use App\Mail\PaymentConfirmedMail;
use App\Models\Category;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\OrderNotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderEmailNotificationTest extends TestCase
{
    use RefreshDatabase;

    private User $customer;
    private User $admin;
    private ProductVariant $variant;

    protected function setUp(): void
    {
        parent::setUp();

        $this->customer = User::factory()->create([
            'role'  => 'pembeli',
            'email' => 'customer@example.com',
            'name'  => 'Test Customer',
        ]);

        $this->admin = User::factory()->create([
            'role'  => 'penjual',
            'email' => 'admin@masgaprinting.com',
            'name'  => 'Store Owner',
        ]);
        config(['admin.email' => $this->admin->email]);

        $category = Category::firstOrCreate(['slug' => 'brosur'], [
            'name' => 'Brosur',
            'slug' => 'brosur',
        ]);

        $product = Product::firstOrCreate([
            'category_id' => $category->id,
            'name'        => 'Brosur A4 Premium',
        ], [
            'description' => 'Brosur A4 print',
            'is_active'   => true,
        ]);

        $this->variant = $product->variants()->firstOrCreate([
            'size_label' => 'A4',
        ], [
            'width_mm'    => 210,
            'height_mm'   => 297,
            'price'       => 50000,
            'cost_price'  => 30000,
            'stock'       => 100,
            'is_active'   => true,
            'weight_gram' => 50,
        ]);
    }

    private function createDummyOrder(array $attributes = []): Order
    {
        return Order::create(array_merge([
            'order_number' => 'ORD-' . strtoupper(Str::random(8)),
            'user_id'      => $this->customer->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 140000,
            'shipping_cost'=> 10000,
            'grand_total'  => 150000,
            'expires_at'   => now()->addHours(24),
        ], $attributes));
    }

    public function test_send_order_created_notification_and_dispatches_email(): void
    {
        Mail::fake();

        $order = $this->createDummyOrder();

        $service = app(OrderNotificationService::class);
        $service->sendOrderCreated($order);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->customer->id,
            'order_id' => $order->id,
            'type'     => 'new_order',
            'channel'  => 'email',
        ]);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->admin->id,
            'order_id' => $order->id,
            'type'     => 'new_order',
            'channel'  => 'email',
        ]);

        Mail::assertSent(OrderCreatedMail::class, function ($mail) {
            return $mail->hasTo('customer@example.com');
        });

        Mail::assertSent(AdminNewOrderMail::class);
    }

    public function test_send_payment_confirmed_notification(): void
    {
        Mail::fake();

        $order = $this->createDummyOrder(['status' => 'paid']);

        $service = app(OrderNotificationService::class);
        $service->sendPaymentConfirmed($order);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->customer->id,
            'order_id' => $order->id,
            'type'     => 'order_status',
            'channel'  => 'email',
        ]);

        Mail::assertSent(PaymentConfirmedMail::class, function ($mail) {
            return $mail->hasTo('customer@example.com');
        });
    }

    public function test_send_order_cancelled_notification(): void
    {
        Mail::fake();

        $order = $this->createDummyOrder(['status' => 'batal']);

        $service = app(OrderNotificationService::class);
        $service->sendOrderCancelled($order, 'sistem', 'Waktu pembayaran telah habis.');

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->customer->id,
            'order_id' => $order->id,
            'type'     => 'order_status',
            'channel'  => 'email',
        ]);

        Mail::assertSent(OrderCancelledMail::class, function ($mail) {
            return $mail->hasTo('customer@example.com');
        });
    }

    public function test_customer_can_list_notifications_and_read_unread_count(): void
    {
        // 2 notifikasi untuk customer
        Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'new_order',
            'channel' => 'email',
            'title'   => 'Pesanan Baru 1',
            'message' => 'Detail 1',
            'status'  => 'sent',
            'is_read' => false,
        ]);

        Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'order_status',
            'channel' => 'email',
            'title'   => 'Pembayaran Berhasil',
            'message' => 'Detail 2',
            'status'  => 'sent',
            'is_read' => true,
        ]);

        // 1 notifikasi untuk user lain
        $otherUser = User::factory()->create(['role' => 'pembeli']);
        Notification::create([
            'user_id' => $otherUser->id,
            'type'    => 'new_order',
            'channel' => 'email',
            'title'   => 'Notif Lain',
            'message' => 'Detail',
            'status'  => 'sent',
            'is_read' => false,
        ]);

        $response = $this->actingAs($this->customer, 'sanctum')
            ->getJson('/api/notifications');

        $response->assertOk()
            ->assertJsonPath('data.total', 2);

        $unreadResponse = $this->actingAs($this->customer, 'sanctum')
            ->getJson('/api/notifications/unread-count');

        $unreadResponse->assertOk()
            ->assertJsonPath('data.unread_count', 1);
    }

    public function test_customer_can_mark_notification_as_read(): void
    {
        $notification = Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'new_order',
            'channel' => 'email',
            'title'   => 'Pesanan Masuk',
            'message' => 'Menunggu Pembayaran',
            'status'  => 'sent',
            'is_read' => false,
        ]);

        $response = $this->actingAs($this->customer, 'sanctum')
            ->patchJson("/api/notifications/{$notification->id}/read");

        $response->assertOk();
        $this->assertTrue($notification->fresh()->is_read);
    }

    public function test_customer_can_mark_all_notifications_as_read(): void
    {
        Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'new_order',
            'channel' => 'email',
            'title'   => 'Pesanan 1',
            'message' => 'Pesan 1',
            'is_read' => false,
        ]);

        Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'order_status',
            'channel' => 'email',
            'title'   => 'Pesanan 2',
            'message' => 'Pesan 2',
            'is_read' => false,
        ]);

        $response = $this->actingAs($this->customer, 'sanctum')
            ->patchJson('/api/notifications/read-all');

        $response->assertOk()
            ->assertJsonPath('data.updated_count', 2);

        $this->assertEquals(0, Notification::where('user_id', $this->customer->id)->unread()->count());
    }

    public function test_admin_can_view_all_notifications_and_stats(): void
    {
        Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'new_order',
            'channel' => 'email',
            'title'   => 'Order 1',
            'message' => 'Message 1',
            'status'  => 'sent',
            'is_read' => true,
        ]);

        Notification::create([
            'user_id' => $this->customer->id,
            'type'    => 'new_order',
            'channel' => 'email',
            'title'   => 'Order 2',
            'message' => 'Message 2',
            'status'  => 'failed',
            'is_read' => false,
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/notifications');

        $response->assertOk()
            ->assertJsonPath('data.total', 2);

        $statsResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/notifications/stats');

        $statsResponse->assertOk()
            ->assertJsonPath('data.email.total_emails', 2)
            ->assertJsonPath('data.email.sent', 1)
            ->assertJsonPath('data.email.failed', 1);
    }

    public function test_admin_can_resend_failed_notification(): void
    {
        Mail::fake();

        $order = $this->createDummyOrder();

        $notification = Notification::create([
            'user_id'  => $this->customer->id,
            'order_id' => $order->id,
            'type'     => 'new_order',
            'channel'  => 'email',
            'title'    => 'Pesanan Dibuat',
            'message'  => 'Silakan bayar',
            'status'   => 'failed',
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/admin/notifications/{$notification->id}/resend");

        $response->assertOk()
            ->assertJsonPath('status', 'success');

        Mail::assertSent(OrderCreatedMail::class);
    }

    public function test_payment_confirmation_creates_incoming_order_notification_for_seller(): void
    {
        Queue::fake();
        $order = $this->createDummyOrder(['status' => 'paid']);

        app(OrderNotificationService::class)->sendPaymentConfirmed($order);

        $this->assertDatabaseHas('notifications', [
            'user_id' => $this->admin->id,
            'order_id' => $order->id,
            'type' => 'new_order',
            'channel' => 'in_app',
            'status' => 'sent',
            'is_read' => false,
        ]);
    }

    public function test_seller_can_list_and_mark_incoming_order_notifications_read(): void
    {
        $order = $this->createDummyOrder(['status' => 'paid']);
        $notification = Notification::create([
            'user_id' => $this->admin->id,
            'order_id' => $order->id,
            'type' => 'new_order',
            'channel' => 'in_app',
            'title' => 'Pesanan baru',
            'message' => 'Siap diproses',
            'status' => 'sent',
            'is_read' => false,
        ]);

        $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/notifications/incoming-orders')
            ->assertOk()
            ->assertJsonPath('data.total', 1)
            ->assertJsonPath('data.data.0.order.order_number', $order->order_number);

        $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/notifications/incoming-orders/unread-count')
            ->assertOk()
            ->assertJsonPath('data.unread_count', 1);

        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/notifications/incoming-orders/{$notification->id}/read")
            ->assertOk()
            ->assertJsonPath('data.is_read', true);

        $this->assertTrue($notification->fresh()->is_read);
    }

    public function test_buyer_cannot_access_incoming_order_notifications_api(): void
    {
        $this->actingAs($this->customer, 'sanctum')
            ->getJson('/api/admin/notifications/incoming-orders')
            ->assertForbidden();
    }
}
