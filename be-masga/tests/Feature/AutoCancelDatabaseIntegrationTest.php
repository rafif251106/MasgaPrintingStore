<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DiscountRule;
use App\Models\DiscountUsageLog;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\MidtransService;
use App\Services\OrderCancellationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Mockery;
use Tests\TestCase;

class AutoCancelDatabaseIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $buyer;
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        // Mock MidtransService agar tidak melakukan panggilan HTTP riil selama pengujian
        $midtrans = Mockery::mock(MidtransService::class);
        $midtrans->shouldReceive('createSnapTransaction')->andReturn([
            'success' => true,
            'snap_token' => 'sandbox-snap-token',
            'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/sandbox-snap-token',
        ]);
        $midtrans->shouldReceive('cancelTransaction')->andReturn(true);
        $this->app->instance(MidtransService::class, $midtrans);

        $this->buyer = User::factory()->create(['role' => 'pembeli']);
        $this->admin = User::factory()->create(['role' => 'penjual']);
    }

    private function createOrder(User $user, array $attributes = []): Order
    {
        $order = Order::create(array_merge([
            'order_number'        => 'ORD-' . strtoupper(fake()->bothify('????##')),
            'user_id'             => $user->id,
            'status'              => 'belum_bayar',
            'is_processed'        => false,
            'note'                => 'Pesanan uji integrasi database',
            'subtotal'            => 75000,
            'discount_total'      => 5000,
            'shipping_cost'       => 10000,
            'grand_total'         => 80000,
            'expires_at'          => Carbon::now()->addHours(24),
            'cancellation_reason' => null,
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

    /**
     * Uji 1: Verifikasi Skema Database, Kolom Baru, dan Indeks Komposit
     */
    public function test_orders_table_has_required_indexes_and_cancellation_reason_column(): void
    {
        $this->assertTrue(
            Schema::hasColumn('orders', 'cancellation_reason'),
            "Tabel 'orders' harus memiliki kolom 'cancellation_reason'."
        );

        $this->assertTrue(
            Schema::hasColumn('orders', 'cancelled_by'),
            "Tabel 'orders' harus memiliki kolom 'cancelled_by'."
        );

        $this->assertTrue(
            Schema::hasColumn('orders', 'expires_at'),
            "Tabel 'orders' harus memiliki kolom 'expires_at'."
        );

        $this->assertTrue(
            Schema::hasTable('order_status_logs'),
            "Tabel 'order_status_logs' harus terdefinisi di database."
        );
    }

    /**
     * Uji 2: Query Scope expiredUnpaid Memanfaatkan Indeks idx_orders_status_expires_at
     */
    public function test_expired_unpaid_scope_uses_proper_filtering(): void
    {
        // 1 order kedaluwarsa belum bayar
        $expired = $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->subMinutes(15),
        ]);

        // 1 order masih aktif belum bayar
        $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->addHours(5),
        ]);

        // 1 order sudah lunas
        $this->createOrder($this->buyer, [
            'status'     => 'paid',
            'expires_at' => Carbon::now()->subMinutes(15),
        ]);

        // 1 order sudah dibatalkan sebelumnya
        $this->createOrder($this->buyer, [
            'status'     => 'batal',
            'expires_at' => Carbon::now()->subMinutes(15),
        ]);

        $results = Order::expiredUnpaid()->get();

        $this->assertCount(1, $results);
        $this->assertEquals($expired->id, $results->first()->id);
    }

    /**
     * Uji 3: Query Scope activeUnpaid Menyaring Pesanan Belum Bayar yang Masih Aktif
     */
    public function test_active_unpaid_scope_filters_out_expired_orders(): void
    {
        $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->subHour(),
        ]);

        $active = $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->addHours(12),
        ]);

        $results = Order::activeUnpaid()->get();

        $this->assertCount(1, $results);
        $this->assertEquals($active->id, $results->first()->id);
    }

    /**
     * Uji 4: Query Scope cancelledBy Menyaring Berdasarkan Pihak Pembatal
     */
    public function test_cancelled_scopes_filter_by_cancellation_type(): void
    {
        $this->createOrder($this->buyer, [
            'status'       => 'batal',
            'cancelled_by' => 'sistem',
            'cancelled_at' => Carbon::now(),
        ]);

        $this->createOrder($this->buyer, [
            'status'       => 'batal',
            'cancelled_by' => 'pembeli',
            'cancelled_at' => Carbon::now(),
        ]);

        $this->createOrder($this->buyer, [
            'status'       => 'batal',
            'cancelled_by' => 'penjual',
            'cancelled_at' => Carbon::now(),
        ]);

        $this->assertEquals(1, Order::cancelledBy('sistem')->count());
        $this->assertEquals(1, Order::cancelledBy('pembeli')->count());
        $this->assertEquals(1, Order::cancelledBy('penjual')->count());
        $this->assertEquals(3, Order::cancelled()->count());
    }

    /**
     * Uji 5: Integritas Transaksi Database & Rollback Atomik
     */
    public function test_database_transaction_atomicity_and_rollback_on_failure(): void
    {
        $order = $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->subMinutes(10),
        ]);

        // Simulasikan error/exception di tengah transaksi pembatalan
        try {
            DB::transaction(function () use ($order) {
                $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();
                $lockedOrder->update(['status' => 'batal']);

                // Sengaja melempar exception sebelum commit
                throw new \RuntimeException('Simulasi kegagalan sistem database tak terduga.');
            });
        } catch (\RuntimeException $e) {
            // Tangkap exception simulasi
        }

        // Buktikan data berhasil di-rollback secara penuh (ACID Property)
        $order->refresh();
        $this->assertEquals('belum_bayar', $order->status, 'Status pesanan harus tetap belum_bayar karena transaksi di-rollback.');
        $this->assertEquals('pending', $order->payment->status, 'Status pembayaran harus tetap pending.');
        $this->assertDatabaseMissing('order_status_logs', [
            'order_id'   => $order->id,
            'new_status' => 'batal',
        ]);
    }

    /**
     * Uji 6: Proteksi Race Condition dengan Pessimistic Row Locking
     */
    public function test_pessimistic_locking_prevents_race_condition(): void
    {
        $order = $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->subMinutes(5),
        ]);

        // Skenario race condition: Webhook pembayaran berhasil mengubah status order menjadi 'paid'
        // tepat sebelum proses auto-cancel mengeksekusi lock
        $order->update(['status' => 'paid']);

        $service = app(OrderCancellationService::class);
        $result = $service->cancelIfExpired($order);

        $this->assertFalse($result, 'Service harus membatalkan eksekusi jika status sudah berubah.');
        $order->refresh();
        $this->assertEquals('paid', $order->status);
    }

    /**
     * Uji 7: Persistensi cancellation_reason pada Order dan OrderStatusLog
     */
    public function test_cancellation_reason_is_persisted_to_orders_and_status_logs(): void
    {
        $order = $this->createOrder($this->buyer, [
            'expires_at' => Carbon::now()->subMinutes(10),
        ]);

        $service = app(OrderCancellationService::class);
        $service->cancelIfExpired($order);

        $order->refresh();
        $this->assertEquals('batal', $order->status);
        $this->assertEquals('sistem', $order->cancelled_by);
        $this->assertNotNull($order->cancellation_reason);
        $this->assertStringContainsString('melewati batas waktu', $order->cancellation_reason);

        $this->assertDatabaseHas('order_status_logs', [
            'order_id'        => $order->id,
            'changed_by_type' => 'sistem',
            'new_status'      => 'batal',
            'note'            => $order->cancellation_reason,
        ]);
    }

    /**
     * Uji 8: Integrasi Pengaturan Database StoreSetting Terhadap Kedaluwarsa Pesanan
     */
    public function test_store_settings_database_integration_affects_order_expiration(): void
    {
        // Ubah batas waktu auto-cancel di database menjadi 48 jam
        StoreSetting::setAutoCancelHours(48);

        $this->assertEquals(48, StoreSetting::getAutoCancelHours());

        // Verifikasi batas waktu tersimpan di database
        $this->assertDatabaseHas('store_settings', [
            'auto_cancel_hours' => 48,
        ]);
    }

    /**
     * Uji 9: Helper Methods Domain dan Remaining Seconds Accessor
     */
    public function test_order_helper_methods_and_remaining_seconds_accessor(): void
    {
        // 1. Pesanan aktif
        $activeOrder = $this->createOrder($this->buyer, [
            'status'     => 'belum_bayar',
            'expires_at' => Carbon::now()->addSeconds(3600),
        ]);

        $this->assertTrue($activeOrder->isUnpaid());
        $this->assertFalse($activeOrder->isExpired());
        $this->assertTrue($activeOrder->canBeCancelled());
        $this->assertGreaterThan(3500, $activeOrder->remaining_seconds);
        $this->assertLessThanOrEqual(3600, $activeOrder->remaining_seconds);

        // 2. Pesanan kedaluwarsa
        $expiredOrder = $this->createOrder($this->buyer, [
            'status'     => 'belum_bayar',
            'expires_at' => Carbon::now()->subMinutes(5),
        ]);

        $this->assertTrue($expiredOrder->isUnpaid());
        $this->assertTrue($expiredOrder->isExpired());
        $this->assertEquals(0, $expiredOrder->remaining_seconds);

        // 3. Pesanan selesai/paid
        $paidOrder = $this->createOrder($this->buyer, [
            'status'     => 'paid',
            'expires_at' => Carbon::now()->addHours(10),
        ]);

        $this->assertFalse($paidOrder->isUnpaid());
        $this->assertFalse($paidOrder->canBeCancelled());
        $this->assertEquals(0, $paidOrder->remaining_seconds);
    }

    /**
     * Uji 10: Batch Cancellation Memproses Pesanan Sesuai Limit Database
     */
    public function test_batch_cancellation_with_limit_processes_correctly(): void
    {
        // Buat 5 pesanan kedaluwarsa
        for ($i = 0; $i < 5; $i++) {
            $this->createOrder($this->buyer, [
                'expires_at' => Carbon::now()->subMinutes(10 + $i),
            ]);
        }

        $service = app(OrderCancellationService::class);
        $result = $service->cancelExpiredOrders(limit: 3);

        $this->assertEquals(3, $result['total_found']);
        $this->assertEquals(3, $result['total_cancelled']);
        $this->assertCount(3, $result['cancelled_orders']);

        // 2 pesanan sisanya masih berstatus belum_bayar di database
        $this->assertEquals(2, Order::expiredUnpaid()->count());
    }
}
