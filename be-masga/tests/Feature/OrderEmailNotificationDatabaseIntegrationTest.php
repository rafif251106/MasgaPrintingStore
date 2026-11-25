<?php

namespace Tests\Feature;

use App\Jobs\SendOrderEmailJob;
use App\Models\Category;
use App\Models\Notification;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Shipment;
use App\Models\User;
use App\Services\OrderNotificationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Tests\TestCase;

/**
 * PPL-12-02: Pengujian Integrasi Basis Data — Notifikasi Email Pesanan
 *
 * Suite ini memvalidasi bahwa:
 * 1. Skema tabel `notifications` memiliki kolom dan indeks yang diperlukan.
 * 2. Data notifikasi tersimpan dengan benar ke database saat event pesanan terjadi.
 * 3. Relasi Eloquent antara Notification ↔ Order ↔ User bekerja konsisten.
 * 4. Query scope yang memanfaatkan indeks komposit menghasilkan hasil yang tepat.
 * 5. Mekanisme resend dan status update berjalan secara atomik.
 * 6. Admin OrderController::updateStatus() memicu notifikasi setelah transisi status.
 */
class OrderEmailNotificationDatabaseIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $buyer;
    private User $admin;
    private Order $order;

    protected function setUp(): void
    {
        parent::setUp();

        $this->buyer = User::factory()->create([
            'role'  => 'pembeli',
            'email' => 'pembeli@example.com',
            'name'  => 'Aisyah Pembeli',
        ]);

        $this->admin = User::where('role', 'penjual')->first() ?? User::factory()->create([
            'role'  => 'penjual',
            'email' => 'admin-test@masgaprinting.com',
            'name'  => 'Aga Penjual',
        ]);
        config(['admin.email' => $this->admin->email]);

        $this->order = $this->createOrder($this->buyer);
    }

    // =========================================================================
    // Helper
    // =========================================================================

    private function createOrder(User $user, array $overrides = []): Order
    {
        $category = Category::firstOrCreate(['slug' => 'stiker'], [
            'name' => 'Stiker',
            'slug' => 'stiker',
        ]);

        $product = Product::firstOrCreate(
            ['category_id' => $category->id, 'name' => 'Stiker Custom A5'],
            ['description' => 'Stiker custom cetak digital', 'is_active' => true]
        );

        $variant = $product->variants()->firstOrCreate(
            ['size_label' => 'A5'],
            [
                'width_mm'    => 148,
                'height_mm'   => 210,
                'price'       => 50000,
                'cost_price'  => 25000,
                'stock'       => 200,
                'is_active'   => true,
                'weight_gram' => 30,
            ]
        );

        $order = Order::create(array_merge([
            'order_number'   => 'ORD-' . strtoupper(Str::random(8)),
            'user_id'        => $user->id,
            'status'         => 'belum_bayar',
            'is_processed'   => false,
            'note'           => 'Pesanan uji integrasi database notifikasi email',
            'subtotal'       => 50000,
            'discount_total' => 0,
            'shipping_cost'  => 10000,
            'grand_total'    => 60000,
            'expires_at'     => Carbon::now()->addHours(24),
            'created_at'     => Carbon::now(),
        ], $overrides));

        Shipment::create([
            'order_id'          => $order->id,
            'recipient_name'    => $user->name,
            'recipient_phone'   => '08123456789',
            'shipping_address'  => 'Jl. Merdeka No. 1, Surabaya',
            'city'              => 'Surabaya',
            'province'          => 'Jawa Timur',
            'postal_code'       => '60111',
            'courier'           => 'JNE',
            'service'           => 'REG',
            'total_weight_gram' => 100,
            'package_length_cm' => 10.0,
            'package_width_cm'  => 10.0,
            'package_height_cm' => 5.0,
        ]);

        Payment::create([
            'order_id'    => $order->id,
            'method'      => 'qris',
            'gateway_ref' => 'REF-' . strtoupper(Str::random(12)),
            'amount'      => 60000,
            'status'      => 'pending',
            'created_at'  => Carbon::now(),
        ]);

        return $order->fresh();
    }

    private function createNotification(array $overrides = []): Notification
    {
        return Notification::create(array_merge([
            'user_id'    => $this->buyer->id,
            'order_id'   => $this->order->id,
            'type'       => 'order_status',
            'channel'    => 'email',
            'title'      => 'Konfirmasi Pesanan',
            'message'    => 'Email konfirmasi pesanan baru.',
            'status'     => 'pending',
            'is_read'    => false,
            'created_at' => Carbon::now(),
        ], $overrides));
    }

    // =========================================================================
    // 1. Validasi Skema Basis Data
    // =========================================================================

    /** @test */
    public function test_notifications_table_has_required_schema_and_indexes(): void
    {
        // Pastikan tabel ada
        $this->assertTrue(Schema::hasTable('notifications'), 'Tabel notifications harus ada');

        // Verifikasi kolom-kolom wajib
        $requiredColumns = [
            'id', 'user_id', 'order_id', 'type', 'channel',
            'title', 'message', 'status', 'is_read', 'sent_at', 'created_at',
        ];
        foreach ($requiredColumns as $column) {
            $this->assertTrue(
                Schema::hasColumn('notifications', $column),
                "Kolom `{$column}` harus ada di tabel notifications"
            );
        }

        // Verifikasi kolom failed_at yang ditambahkan oleh migrasi integrasi
        $this->assertTrue(
            Schema::hasColumn('notifications', 'failed_at'),
            'Kolom `failed_at` harus ada setelah migrasi integrasi database'
        );

        // Verifikasi enum status
        $notif = $this->createNotification(['status' => 'pending']);
        $this->assertEquals('pending', $notif->fresh()->status);

        $notif->update(['status' => 'sent']);
        $this->assertEquals('sent', $notif->fresh()->status);

        $notif->update(['status' => 'failed']);
        $this->assertEquals('failed', $notif->fresh()->status);
    }

    // =========================================================================
    // 2. Validasi Penyimpanan Data Notifikasi ke Database
    // =========================================================================

    /** @test */
    public function test_notification_is_persisted_correctly_on_order_created(): void
    {
        Queue::fake();

        $service = app(OrderNotificationService::class);
        $service->sendOrderCreated($this->order);

        // Harus ada notifikasi in-app untuk pembeli (status langsung 'sent')
        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'new_order',
            'channel'  => 'in_app',
            'status'   => 'sent',
            'is_read'  => false,
        ]);

        // Harus ada notifikasi email untuk pembeli (status 'pending' sampai job berhasil)
        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'new_order',
            'channel'  => 'email',
            'status'   => 'pending',
        ]);

        // Harus ada notifikasi email untuk admin toko
        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->admin->id,
            'order_id' => $this->order->id,
            'type'     => 'new_order',
            'channel'  => 'email',
            'status'   => 'pending',
        ]);

        // Job email harus sudah di-dispatch ke antrean (2 email: pembeli + admin)
        Queue::assertPushed(SendOrderEmailJob::class, 2);
    }

    /** @test */
    public function test_notification_is_persisted_correctly_on_payment_confirmed(): void
    {
        Queue::fake();

        $service = app(OrderNotificationService::class);
        $service->sendPaymentConfirmed($this->order);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'in_app',
            'status'   => 'sent',
        ]);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'email',
            'status'   => 'pending',
        ]);

        Queue::assertPushed(SendOrderEmailJob::class, 1);
    }

    /** @test */
    public function test_notification_is_persisted_correctly_on_order_cancelled(): void
    {
        Queue::fake();

        $service = app(OrderNotificationService::class);
        $service->sendOrderCancelled($this->order, 'sistem', 'Pembayaran melewati batas waktu.');

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'in_app',
            'status'   => 'sent',
        ]);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'email',
            'status'   => 'pending',
        ]);

        Queue::assertPushed(SendOrderEmailJob::class, 1);
    }

    /** @test */
    public function test_notification_is_persisted_correctly_on_order_status_changed(): void
    {
        Queue::fake();

        $service = app(OrderNotificationService::class);

        foreach (['dikemas', 'dikirim', 'selesai'] as $status) {
            $this->order->update(['status' => $status]);
            $service->sendOrderStatusChanged($this->order, $status);

            $this->assertDatabaseHas('notifications', [
                'user_id'  => $this->buyer->id,
                'order_id' => $this->order->id,
                'type'     => 'order_status',
                'channel'  => 'in_app',
                'status'   => 'sent',
            ]);

            $this->assertDatabaseHas('notifications', [
                'user_id'  => $this->buyer->id,
                'order_id' => $this->order->id,
                'type'     => 'order_status',
                'channel'  => 'email',
                'status'   => 'pending',
            ]);
        }

        // 3 status × 1 email dispatch = 3 job total
        Queue::assertPushed(SendOrderEmailJob::class, 3);
    }

    // =========================================================================
    // 3. Validasi Relasi Eloquent (Notification ↔ Order ↔ User)
    // =========================================================================

    /** @test */
    public function test_order_has_notifications_relationship(): void
    {
        $this->createNotification(['channel' => 'in_app', 'status' => 'sent']);
        $this->createNotification(['channel' => 'email',  'status' => 'pending']);

        $orderWithNotifs = $this->order->fresh(['notifications']);

        $this->assertCount(2, $orderWithNotifs->notifications);
        $this->assertInstanceOf(Notification::class, $orderWithNotifs->notifications->first());
    }

    /** @test */
    public function test_user_has_notifications_relationship(): void
    {
        $this->createNotification();
        $this->createNotification(['channel' => 'in_app']);

        $userWithNotifs = $this->buyer->fresh(['notifications']);

        $this->assertGreaterThanOrEqual(2, $userWithNotifs->notifications->count());
        $this->assertTrue(
            $userWithNotifs->notifications->every(fn ($n) => $n->user_id === $this->buyer->id)
        );
    }

    /** @test */
    public function test_notification_belongs_to_user_and_order(): void
    {
        $notif = $this->createNotification();
        $loaded = $notif->fresh(['user', 'order']);

        $this->assertNotNull($loaded->user);
        $this->assertNotNull($loaded->order);
        $this->assertEquals($this->buyer->id, $loaded->user->id);
        $this->assertEquals($this->order->id, $loaded->order->id);
    }

    // =========================================================================
    // 4. Validasi Query Scope Memanfaatkan Indeks Komposit
    // =========================================================================

    /** @test */
    public function test_unread_scope_filters_correctly(): void
    {
        $this->createNotification(['is_read' => false]);
        $this->createNotification(['is_read' => true]);

        $unread = Notification::where('user_id', $this->buyer->id)->unread()->get();
        $this->assertTrue($unread->every(fn ($n) => ! $n->is_read));
        $this->assertGreaterThanOrEqual(1, $unread->count());
    }

    /** @test */
    public function test_email_scope_filters_by_channel_correctly(): void
    {
        $this->createNotification(['channel' => 'email']);
        $this->createNotification(['channel' => 'in_app']);

        $emails  = Notification::where('user_id', $this->buyer->id)->email()->get();
        $inApps  = Notification::where('user_id', $this->buyer->id)->inApp()->get();

        $this->assertTrue($emails->every(fn ($n) => $n->channel === 'email'));
        $this->assertTrue($inApps->every(fn ($n) => $n->channel === 'in_app'));
    }

    /** @test */
    public function test_email_failed_scope_uses_channel_status_index(): void
    {
        $this->createNotification(['channel' => 'email', 'status' => 'failed']);
        $this->createNotification(['channel' => 'email', 'status' => 'sent']);
        $this->createNotification(['channel' => 'in_app', 'status' => 'failed']);

        $failedEmails = Notification::emailFailed()->get();

        $this->assertTrue($failedEmails->every(
            fn ($n) => $n->channel === 'email' && $n->status === 'failed'
        ));
        $this->assertGreaterThanOrEqual(1, $failedEmails->count());
    }

    /** @test */
    public function test_email_pending_scope_filters_pending_emails(): void
    {
        $this->createNotification(['channel' => 'email', 'status' => 'pending']);
        $this->createNotification(['channel' => 'email', 'status' => 'sent']);

        $pendingEmails = Notification::emailPending()->get();

        $this->assertTrue($pendingEmails->every(
            fn ($n) => $n->channel === 'email' && $n->status === 'pending'
        ));
    }

    // =========================================================================
    // 5. Validasi Status Transition & Kolom Audit
    // =========================================================================

    /** @test */
    public function test_mark_as_sent_updates_status_and_sent_at(): void
    {
        $notif = $this->createNotification(['status' => 'pending']);
        $notif->markAsSent();

        $fresh = $notif->fresh();
        $this->assertEquals('sent', $fresh->status);
        $this->assertNotNull($fresh->sent_at);
    }

    /** @test */
    public function test_mark_as_failed_updates_status_and_failed_at(): void
    {
        $notif = $this->createNotification(['status' => 'pending']);
        $notif->markAsFailed();

        $fresh = $notif->fresh();
        $this->assertEquals('failed', $fresh->status);
        $this->assertNotNull($fresh->failed_at);
    }

    /** @test */
    public function test_mark_as_read_sets_is_read_to_true(): void
    {
        $notif = $this->createNotification(['is_read' => false, 'channel' => 'in_app']);
        $notif->markAsRead();

        $this->assertTrue($notif->fresh()->is_read);
    }

    /** @test */
    public function test_is_resendable_returns_correct_boolean(): void
    {
        $resendable = $this->createNotification(['channel' => 'email', 'status' => 'failed']);
        $notResendable1 = $this->createNotification(['channel' => 'in_app', 'status' => 'failed']);
        $notResendable2 = $this->createNotification(['channel' => 'email', 'status' => 'sent']);

        $this->assertTrue($resendable->isResendable());
        $this->assertFalse($notResendable1->isResendable());
        $this->assertFalse($notResendable2->isResendable());
    }

    // =========================================================================
    // 6. Validasi Mekanisme Resend
    // =========================================================================

    /** @test */
    public function test_resend_notification_dispatches_job_and_resets_status_to_pending(): void
    {
        Queue::fake();

        $failedNotif = $this->createNotification(['status' => 'failed']);

        $service = app(OrderNotificationService::class);
        $result  = $service->resendNotification($failedNotif);

        $this->assertTrue($result);
        $this->assertEquals('pending', $failedNotif->fresh()->status);
        Queue::assertPushed(SendOrderEmailJob::class, 1);
    }

    /** @test */
    public function test_resend_notification_returns_false_for_non_email_channel(): void
    {
        Queue::fake();

        $inAppNotif = $this->createNotification(['channel' => 'in_app', 'status' => 'failed']);

        $service = app(OrderNotificationService::class);
        $result  = $service->resendNotification($inAppNotif);

        $this->assertFalse($result);
        Queue::assertNothingPushed();
    }

    // =========================================================================
    // 7. Validasi Integrasi Admin OrderController — Hook Notifikasi
    // =========================================================================

    /** @test */
    public function test_admin_update_status_to_dikemas_triggers_notification(): void
    {
        Queue::fake();

        $this->order->update(['status' => 'paid']);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/orders/{$this->order->id}/status", [
                'status' => 'dikemas',
            ]);

        $response->assertOk()
            ->assertJsonPath('status', 'success');

        // Verifikasi notifikasi tersimpan ke database
        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'in_app',
            'status'   => 'sent',
        ]);

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'email',
            'status'   => 'pending',
        ]);
    }

    /** @test */
    public function test_admin_update_status_to_dikirim_triggers_notification(): void
    {
        Queue::fake();

        $this->order->update(['status' => 'dikemas']);

        Shipment::where('order_id', $this->order->id)->update(['tracking_number' => 'JNE12345678']);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/orders/{$this->order->id}/status", [
                'status' => 'dikirim',
                'note'   => 'Paket diserahkan ke kurir JNE.',
                'tracking_number' => 'JNE12345678',
            ]);

        $response->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'in_app',
            'status'   => 'sent',
        ]);
    }

    /** @test */
    public function test_admin_update_status_to_selesai_triggers_notification(): void
    {
        Queue::fake();

        $this->order->update(['status' => 'dikirim']);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/orders/{$this->order->id}/status", [
                'status' => 'selesai',
            ]);

        $response->assertOk();

        $this->assertDatabaseHas('notifications', [
            'user_id'  => $this->buyer->id,
            'order_id' => $this->order->id,
            'type'     => 'order_status',
            'channel'  => 'email',
        ]);
    }

    // =========================================================================
    // 8. Validasi Atomisitas Transaksi Database
    // =========================================================================

    /** @test */
    public function test_notification_creation_is_atomic_and_rollbacks_on_failure(): void
    {
        $countBefore = Notification::count();

        try {
            DB::transaction(function () {
                Notification::create([
                    'user_id'    => $this->buyer->id,
                    'order_id'   => $this->order->id,
                    'type'       => 'order_status',
                    'channel'    => 'email',
                    'title'      => 'Test Atomisitas',
                    'message'    => 'Pesan ini seharusnya tidak tersimpan.',
                    'status'     => 'pending',
                    'is_read'    => false,
                    'created_at' => Carbon::now(),
                ]);

                // Paksa rollback dengan exception
                throw new \RuntimeException('Simulasi kegagalan transaksi');
            });
        } catch (\RuntimeException) {
            // Expected
        }

        // Jumlah notifikasi tidak boleh bertambah
        $this->assertEquals($countBefore, Notification::count());
    }

    // =========================================================================
    // 9. Validasi Statistik Admin (memanfaatkan idx_notif_channel_status)
    // =========================================================================

    /** @test */
    public function test_admin_notification_stats_endpoint_returns_correct_aggregates(): void
    {
        // Setup data notifikasi dengan berbagai status
        $this->createNotification(['channel' => 'email', 'status' => 'sent']);
        $this->createNotification(['channel' => 'email', 'status' => 'sent']);
        $this->createNotification(['channel' => 'email', 'status' => 'pending']);
        $this->createNotification(['channel' => 'email', 'status' => 'failed']);
        $this->createNotification(['channel' => 'in_app', 'status' => 'sent', 'is_read' => false]);
        $this->createNotification(['channel' => 'in_app', 'status' => 'sent', 'is_read' => true]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/admin/notifications/stats');

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonStructure([
                'data' => [
                    'email'  => ['total_emails', 'sent', 'pending', 'failed'],
                    'in_app' => ['total_in_app', 'unread'],
                ],
            ]);

        $data = $response->json('data');
        $this->assertGreaterThanOrEqual(2, $data['email']['sent']);
        $this->assertGreaterThanOrEqual(1, $data['email']['pending']);
        $this->assertGreaterThanOrEqual(1, $data['email']['failed']);
        $this->assertGreaterThanOrEqual(1, $data['in_app']['unread']);
    }

    /** @test */
    public function test_unread_count_api_endpoint_uses_notification_relation(): void
    {
        // Buat beberapa notifikasi in-app yang belum dibaca
        $this->createNotification(['channel' => 'in_app', 'is_read' => false]);
        $this->createNotification(['channel' => 'in_app', 'is_read' => false]);
        $this->createNotification(['channel' => 'in_app', 'is_read' => true]);

        $response = $this->actingAs($this->buyer, 'sanctum')
            ->getJson('/api/notifications/unread-count');

        $response->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.unread_count', 2);
    }
}
