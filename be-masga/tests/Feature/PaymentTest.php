<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Payment;
use App\Services\MidtransService;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Mockery;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Order $order;
    private Payment $payment;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'email' => 'buyer@test.com',
            'role'  => 'pembeli',
        ]);

        $this->order = Order::create([
            'order_number' => 'ORD-20261110-TEST01',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 50000,
            'shipping_cost'=> 0,
            'grand_total'  => 50000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->payment = Payment::create([
            'order_id'       => $this->order->id,
            'method'         => 'qris',
            'gateway_ref'    => 'PAY-TEST123',
            'amount'         => 50000,
            'status'         => 'pending',
            'midtrans_order_id' => 'ORD-20261110-TEST01',
            'expires_at'     => now()->addDay(),
            'created_at'     => now(),
        ]);
    }

    protected function mockMidtrans(array $return): void
    {
        $mock = Mockery::mock(MidtransService::class);
        $mock->shouldReceive('handleNotification')->once()->andReturn($return);
        $this->app->instance(MidtransService::class, $mock);
    }

    // ─── POST /api/payment/notification ──────────────────────────

    public function test_midtrans_notification_settlement_updates_order_to_paid(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'settlement',
            'payment_type'    => 'qris',
            'transaction_id'  => 'TRX-123456',
            'gross_amount'    => '50000.00',
            'fraud_status'    => null,
        ]);

        $response = $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'settlement',
            'payment_type'      => 'qris',
            'transaction_id'    => 'TRX-123456',
            'gross_amount'      => '50000.00',
        ]);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success', 'message' => 'Notifikasi pembayaran diproses.']);

        $this->order->refresh();
        $this->payment->refresh();

        $this->assertEquals('paid', $this->order->status);
        $this->assertNotNull($this->order->paid_at);
        $this->assertEquals('paid', $this->payment->status);
        $this->assertEquals('qris', $this->payment->payment_type);
        $this->assertEquals('TRX-123456', $this->payment->transaction_id);
        $this->assertEquals('settlement', $this->payment->transaction_status);

        $this->assertDatabaseHas('order_status_logs', [
            'order_id'   => $this->order->id,
            'new_status' => 'paid',
            'changed_by' => null,
        ]);
    }

    public function test_status_poll_reconciles_paid_transaction_from_midtrans(): void
    {
        $mock = Mockery::mock(MidtransService::class);
        $mock->shouldReceive('getTransactionStatus')->once()
            ->with('ORD-20261110-TEST01')
            ->andReturn([
                'success' => true,
                'transaction_status' => 'settlement',
                'payment_type' => 'qris',
                'transaction_id' => 'TRX-STATUS-PAID',
                'gross_amount' => '50000.00',
                'fraud_status' => null,
                'qr_image_url' => null,
            ]);
        $this->app->instance(MidtransService::class, $mock);

        $this->getJson('/api/payment/status/ORD-20261110-TEST01')
            ->assertOk()
            ->assertJsonPath('data.order_status', 'paid')
            ->assertJsonPath('data.payment.status', 'paid')
            ->assertJsonPath('data.payment.transaction_status', 'settlement');

        $this->assertSame('paid', $this->order->refresh()->status);
        $this->assertSame('paid', $this->payment->refresh()->status);
        $this->assertSame('TRX-STATUS-PAID', $this->payment->transaction_id);
        $this->assertNotNull($this->payment->paid_at);
    }

    public function test_status_poll_does_not_reconcile_when_midtrans_amount_does_not_match(): void
    {
        $mock = Mockery::mock(MidtransService::class);
        $mock->shouldReceive('getTransactionStatus')->once()
            ->andReturn([
                'success' => true,
                'transaction_status' => 'settlement',
                'payment_type' => 'qris',
                'transaction_id' => 'TRX-WRONG-AMOUNT',
                'gross_amount' => '1.00',
            ]);
        $this->app->instance(MidtransService::class, $mock);

        $this->getJson('/api/payment/status/ORD-20261110-TEST01')
            ->assertOk()
            ->assertJsonPath('data.order_status', 'belum_bayar')
            ->assertJsonPath('data.payment.status', 'pending');

        $this->assertSame('belum_bayar', $this->order->refresh()->status);
        $this->assertSame('pending', $this->payment->refresh()->status);
    }

    public function test_midtrans_notification_capture_updates_order_to_paid(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'capture',
            'payment_type'    => 'credit_card',
            'transaction_id'  => 'TRX-789012',
            'gross_amount'    => '50000.00',
            'fraud_status'    => 'accept',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'capture',
            'payment_type'      => 'credit_card',
            'fraud_status'      => 'accept',
            'transaction_id'    => 'TRX-789012',
            'gross_amount'      => '50000.00',
        ]);

        $this->order->refresh();
        $this->assertEquals('paid', $this->order->status);
    }

    public function test_midtrans_notification_credit_card_challenge_stays_pending(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'capture',
            'payment_type'    => 'credit_card',
            'transaction_id'  => 'TRX-333',
            'gross_amount'    => '50000.00',
            'fraud_status'    => 'challenge',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'capture',
            'payment_type'      => 'credit_card',
            'fraud_status'      => 'challenge',
            'transaction_id'    => 'TRX-333',
            'gross_amount'      => '50000.00',
        ]);

        $this->order->refresh();
        $this->assertEquals('menunggu_verifikasi', $this->order->status);
    }

    public function test_midtrans_notification_deny_updates_order_to_batal(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'deny',
            'payment_type'    => 'bank_transfer',
            'transaction_id'  => null,
            'gross_amount'    => '50000.00',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'deny',
            'payment_type'      => 'bank_transfer',
            'gross_amount'      => '50000.00',
        ]);

        $this->order->refresh();
        $this->assertEquals('batal', $this->order->status);
        $this->assertEquals('failed', $this->payment->refresh()->status);
    }

    public function test_midtrans_notification_expire_updates_order_to_batal(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'expire',
            'payment_type'    => 'echannel',
            'transaction_id'  => null,
            'gross_amount'    => '50000.00',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'expire',
            'payment_type'      => 'echannel',
            'gross_amount'      => '50000.00',
        ]);

        $this->order->refresh();
        $this->assertEquals('batal', $this->order->status);
    }

    public function test_midtrans_notification_cancel_updates_order_to_batal(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'cancel',
            'payment_type'    => 'qris',
            'transaction_id'  => null,
            'gross_amount'    => '50000.00',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'cancel',
            'payment_type'      => 'qris',
            'gross_amount'      => '50000.00',
        ]);

        $this->order->refresh();
        $this->assertEquals('batal', $this->order->status);
    }

    public function test_midtrans_notification_unknown_status_defaults_to_belum_bayar(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-TEST01',
            'transaction_status'=> 'unknown_status',
            'payment_type'    => 'qris',
            'transaction_id'  => null,
            'gross_amount'    => '50000.00',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'unknown_status',
            'payment_type'      => 'qris',
            'gross_amount'      => '50000.00',
        ]);

        $this->order->refresh();
        $this->assertEquals('belum_bayar', $this->order->status);
    }

    public function test_midtrans_notification_without_order_id_returns_400(): void
    {
        $this->mockMidtrans([
            'success' => true,
            'order_id' => null,
        ]);

        $this->postJson('/api/payment/notification', [
            'transaction_status'=> 'settlement',
            'payment_type'      => 'qris',
        ])->assertStatus(400)
         ->assertJson(['status' => 'error']);
    }

    public function test_midtrans_notification_for_nonexistent_order_returns_404(): void
    {
        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-NONEXISTENT',
            'transaction_status'=> 'settlement',
            'payment_type'    => 'qris',
            'gross_amount'    => '50000.00',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-NONEXISTENT',
            'transaction_status'=> 'settlement',
            'payment_type'      => 'qris',
            'gross_amount'      => '50000.00',
        ])->assertStatus(404)
         ->assertJson(['status' => 'error']);
    }

    public function test_midtrans_notification_for_order_without_payment_returns_404(): void
    {
        $orderWithoutPayment = Order::create([
            'order_number' => 'ORD-20261110-NOPAY',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 25000,
            'grand_total'  => 25000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->mockMidtrans([
            'success'         => true,
            'order_id'        => 'ORD-20261110-NOPAY',
            'transaction_status'=> 'settlement',
            'payment_type'    => 'qris',
            'gross_amount'    => '25000.00',
        ]);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-NOPAY',
            'transaction_status'=> 'settlement',
            'payment_type'      => 'qris',
            'gross_amount'      => '25000.00',
        ])->assertStatus(404)
         ->assertJson(['status' => 'error']);

        $orderWithoutPayment->refresh();
        $this->assertEquals('belum_bayar', $orderWithoutPayment->status);
    }

    public function test_midtrans_notification_handler_failure_returns_400(): void
    {
        $mock = Mockery::mock(MidtransService::class);
        $mock->shouldReceive('handleNotification')->once()->andReturn([
            'success' => false,
            'error'   => 'Invalid signature',
        ]);
        $this->app->instance(MidtransService::class, $mock);

        $this->postJson('/api/payment/notification', [
            'order_id'          => 'ORD-20261110-TEST01',
            'transaction_status'=> 'settlement',
        ])->assertStatus(400)
         ->assertJson(['status' => 'error']);

        $this->order->refresh();
        $this->assertEquals('belum_bayar', $this->order->status);
    }
}
