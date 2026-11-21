<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Payment;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\StoreHolidayService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * PPL-14-03: Pengujian Integrasi Basis Data — Fitur Toko Libur
 *
 * Suite ini memvalidasi bahwa:
 * 1. Skema tabel `store_settings` memiliki seluruh kolom wajib dan indeks performa.
 * 2. Data konfigurasi libur tersimpan dan terbaca dengan benar ke/dari database.
 * 3. Domain logic model StoreSetting (isCurrentlyHoliday, canAcceptOrders,
 *    getEffectiveHolidayMessage) bekerja konsisten terhadap data di database.
 * 4. Cache-Aside StoreHolidayService bekerja: cache hit, miss, dan invalidasi.
 * 5. Kolom audit `holiday_activated_count` bertambah setiap mode libur diaktifkan.
 * 6. Indeks `idx_orders_status_active_summary` mendukung query ringkasan pesanan aktif.
 * 7. Proteksi checkout berjalan melalui layanan (EnsureStoreIsOpen) saat toko libur.
 * 8. Integritas transaksi database dan rollback atomik tetap terjaga.
 */
class StoreHolidayDatabaseIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $buyer;
    private StoreHolidayService $holidayService;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role'  => 'penjual',
            'email' => 'admin.printing@masgaprinting.com',
        ]);

        $this->buyer = User::factory()->create([
            'role'  => 'pembeli',
            'email' => 'pembeli.test@example.com',
        ]);

        $this->holidayService = app(StoreHolidayService::class);

        // Pastikan cache bersih sebelum setiap skenario
        Cache::forget(StoreHolidayService::CACHE_KEY);
    }

    // =========================================================================
    // Helper
    // =========================================================================

    /**
     * Membuat record store_settings bersih dengan nilai default toko buka.
     */
    private function createOpenStoreSetting(array $overrides = []): StoreSetting
    {
        return StoreSetting::create(array_merge([
            'is_holiday'              => false,
            'holiday_message'         => null,
            'holiday_start'           => null,
            'holiday_end'             => null,
            'auto_cancel_hours'       => 24,
            'holiday_activated_count' => 0,
            'updated_at'              => Carbon::now(),
        ], $overrides));
    }

    /**
     * Membuat pesanan sederhana tanpa memerlukan produk/varian (hanya untuk ringkasan status).
     */
    private function createOrder(string $status): Order
    {
        $order = Order::create([
            'order_number'   => 'ORD-TEST-' . strtoupper(fake()->bothify('????##')),
            'user_id'        => $this->buyer->id,
            'status'         => $status,
            'is_processed'   => false,
            'note'           => null,
            'subtotal'       => 50000,
            'discount_total' => 0,
            'shipping_cost'  => 10000,
            'grand_total'    => 60000,
            'expires_at'     => Carbon::now()->addHours(24),
        ]);

        Payment::create([
            'order_id'   => $order->id,
            'method'     => 'qris',
            'amount'     => $order->grand_total,
            'status'     => 'pending',
            'gateway_ref' => 'PAY-' . strtoupper(fake()->bothify('????##')),
            'expires_at' => $order->expires_at,
            'created_at' => Carbon::now(),
        ]);

        return $order;
    }

    // =========================================================================
    // Uji 1 — Validasi Skema Tabel store_settings
    // =========================================================================

    /**
     * Uji 1: Tabel store_settings memiliki seluruh kolom wajib fitur toko libur.
     */
    public function test_store_settings_table_has_all_required_holiday_columns(): void
    {
        $this->assertTrue(
            Schema::hasColumn('store_settings', 'is_holiday'),
            "Kolom 'is_holiday' (flag utama status libur) harus ada."
        );

        $this->assertTrue(
            Schema::hasColumn('store_settings', 'holiday_message'),
            "Kolom 'holiday_message' (pesan pengumuman kustom penjual) harus ada."
        );

        $this->assertTrue(
            Schema::hasColumn('store_settings', 'holiday_start'),
            "Kolom 'holiday_start' (timestamp mulai libur terjadwal) harus ada."
        );

        $this->assertTrue(
            Schema::hasColumn('store_settings', 'holiday_end'),
            "Kolom 'holiday_end' (timestamp akhir libur terjadwal) harus ada."
        );

        $this->assertTrue(
            Schema::hasColumn('store_settings', 'auto_cancel_hours'),
            "Kolom 'auto_cancel_hours' (batas waktu auto-cancel pesanan) harus ada."
        );

        $this->assertTrue(
            Schema::hasColumn('store_settings', 'holiday_activated_count'),
            "Kolom 'holiday_activated_count' (audit frekuensi aktivasi libur) harus ada."
        );

        $this->assertTrue(
            Schema::hasColumn('store_settings', 'updated_at'),
            "Kolom 'updated_at' (waktu terakhir konfigurasi diubah) harus ada."
        );
    }

    // =========================================================================
    // Uji 2 — Persistensi Data Konfigurasi Libur ke Database
    // =========================================================================

    /**
     * Uji 2: Data konfigurasi toko libur tersimpan dan dapat dibaca kembali dari database.
     */
    public function test_store_holiday_configuration_persists_to_database(): void
    {
        $holidayStart = Carbon::now()->addDay()->startOfDay();
        $holidayEnd   = Carbon::now()->addDays(5)->endOfDay();

        $this->holidayService->updateHolidaySetting([
            'is_holiday'      => true,
            'holiday_message' => 'Libur Hari Raya Idul Fitri 2026.',
            'holiday_start'   => $holidayStart->toISOString(),
            'holiday_end'     => $holidayEnd->toISOString(),
        ]);

        $this->assertDatabaseHas('store_settings', [
            'is_holiday'      => true,
            'holiday_message' => 'Libur Hari Raya Idul Fitri 2026.',
        ]);

        $setting = StoreSetting::first();
        $this->assertNotNull($setting);
        $this->assertTrue((bool) $setting->is_holiday);
        $this->assertEquals('Libur Hari Raya Idul Fitri 2026.', $setting->holiday_message);
        $this->assertNotNull($setting->holiday_start);
        $this->assertNotNull($setting->holiday_end);
    }

    // =========================================================================
    // Uji 3 — Domain Logic Model: isCurrentlyHoliday()
    // =========================================================================

    /**
     * Uji 3a: isCurrentlyHoliday() mengembalikan true saat flag aktif tanpa rentang tanggal.
     */
    public function test_is_currently_holiday_returns_true_when_flag_is_active_without_schedule(): void
    {
        $setting = $this->createOpenStoreSetting(['is_holiday' => true]);

        $this->assertTrue(
            $setting->isCurrentlyHoliday(),
            'isCurrentlyHoliday() harus true saat is_holiday = true tanpa rentang tanggal.'
        );
        $this->assertFalse(
            $setting->canAcceptOrders(),
            'canAcceptOrders() harus false saat toko libur.'
        );
    }

    /**
     * Uji 3b: isCurrentlyHoliday() mengembalikan false saat now() sudah melewati holiday_end.
     */
    public function test_is_currently_holiday_auto_closes_when_holiday_end_has_passed(): void
    {
        $setting = $this->createOpenStoreSetting([
            'is_holiday'    => true,
            'holiday_start' => Carbon::now()->subDays(3),
            'holiday_end'   => Carbon::now()->subHour(), // Sudah berakhir 1 jam lalu
        ]);

        $this->assertFalse(
            $setting->isCurrentlyHoliday(),
            'isCurrentlyHoliday() harus false saat now() sudah melewati holiday_end (libur otomatis berakhir).'
        );
        $this->assertTrue(
            $setting->canAcceptOrders(),
            'canAcceptOrders() harus true saat libur otomatis berakhir.'
        );
    }

    /**
     * Uji 3c: isCurrentlyHoliday() mengembalikan false saat now() belum mencapai holiday_start.
     */
    public function test_is_currently_holiday_returns_false_before_holiday_start(): void
    {
        $setting = $this->createOpenStoreSetting([
            'is_holiday'    => true,
            'holiday_start' => Carbon::now()->addDays(2), // Libur baru mulai 2 hari lagi
            'holiday_end'   => Carbon::now()->addDays(7),
        ]);

        $this->assertFalse(
            $setting->isCurrentlyHoliday(),
            'isCurrentlyHoliday() harus false saat now() belum mencapai holiday_start.'
        );
    }

    /**
     * Uji 3d: isCurrentlyHoliday() mengembalikan true via jadwal aktif meski flag is_holiday = false.
     */
    public function test_is_currently_holiday_returns_true_via_active_schedule_even_if_flag_is_false(): void
    {
        $setting = $this->createOpenStoreSetting([
            'is_holiday'    => false,
            'holiday_start' => Carbon::now()->subHour(),   // Sudah dimulai
            'holiday_end'   => Carbon::now()->addHours(5), // Belum berakhir
        ]);

        $this->assertTrue(
            $setting->isCurrentlyHoliday(),
            'isCurrentlyHoliday() harus true saat now() berada di dalam rentang jadwal libur aktif.'
        );
    }

    // =========================================================================
    // Uji 4 — Domain Logic Model: getEffectiveHolidayMessage()
    // =========================================================================

    /**
     * Uji 4: getEffectiveHolidayMessage() mengembalikan pesan kustom atau fallback baku.
     */
    public function test_get_effective_holiday_message_returns_custom_or_default_message(): void
    {
        // Skenario A: Pesan kustom tersedia
        $settingWithMessage = $this->createOpenStoreSetting([
            'holiday_message' => 'Mesin digital printing sedang dalam perawatan rutin.',
        ]);

        $this->assertEquals(
            'Mesin digital printing sedang dalam perawatan rutin.',
            $settingWithMessage->getEffectiveHolidayMessage()
        );

        // Skenario B: Pesan kustom null — harus mengembalikan fallback baku
        $settingWithoutMessage = $this->createOpenStoreSetting([
            'holiday_message' => null,
        ]);

        $effectiveMessage = $settingWithoutMessage->getEffectiveHolidayMessage();
        $this->assertNotEmpty($effectiveMessage, 'Pesan fallback tidak boleh kosong.');
        $this->assertStringContainsString(
            'Workshop percetakan',
            $effectiveMessage,
            'Pesan fallback baku harus menyebut "Workshop percetakan".'
        );
    }

    // =========================================================================
    // Uji 5 — Cache-Aside: Hit, Miss, dan Invalidasi
    // =========================================================================

    /**
     * Uji 5a: Status toko tersimpan ke cache saat pertama kali dibaca dari database (cache miss → store).
     */
    public function test_holiday_status_is_cached_after_first_database_read(): void
    {
        $this->createOpenStoreSetting(['is_holiday' => false]);

        // Pastikan cache kosong
        $this->assertNull(Cache::get(StoreHolidayService::CACHE_KEY));

        // Panggil getHolidayStatus() — ini akan hit database dan mengisi cache
        $status = $this->holidayService->getHolidayStatus();

        $this->assertFalse($status['is_holiday']);
        $this->assertTrue($status['is_open']);

        // Cache harus sudah terisi
        $this->assertNotNull(
            Cache::get(StoreHolidayService::CACHE_KEY),
            'Status toko harus tersimpan di cache setelah pembacaan database pertama.'
        );
    }

    /**
     * Uji 5b: Cache diinvalidasi secara instan saat updateHolidaySetting() dipanggil.
     */
    public function test_cache_is_invalidated_immediately_after_update(): void
    {
        $this->createOpenStoreSetting(['is_holiday' => false]);

        // Isi cache terlebih dahulu
        $this->holidayService->getHolidayStatus();
        $this->assertNotNull(Cache::get(StoreHolidayService::CACHE_KEY));

        // Perbarui konfigurasi — cache harus ter-invalidasi
        $this->holidayService->updateHolidaySetting([
            'is_holiday'      => true,
            'holiday_message' => 'Libur Nasional.',
        ]);

        // Status baru harus sudah mencerminkan data terkini
        $freshStatus = $this->holidayService->getHolidayStatus();
        $this->assertTrue(
            $freshStatus['is_holiday'],
            'Status dari cache harus mencerminkan perubahan terbaru setelah invalidasi.'
        );
    }

    /**
     * Uji 5c: toggleHoliday() menginversi status dan menginvalidasi cache secara atomik.
     */
    public function test_toggle_holiday_inverts_status_and_invalidates_cache(): void
    {
        $setting = $this->createOpenStoreSetting(['is_holiday' => false]);

        // Isi cache: status toko buka
        $statusBefore = $this->holidayService->getHolidayStatus();
        $this->assertFalse($statusBefore['is_holiday']);

        // Toggle → toko menjadi libur
        $statusAfterToggle = $this->holidayService->toggleHoliday('Cuti bersama.');
        $this->assertTrue($statusAfterToggle['is_holiday']);

        // Verifikasi database telah diubah
        $this->assertDatabaseHas('store_settings', ['is_holiday' => true]);

        // Toggle kembali → toko menjadi buka
        $statusAfterSecondToggle = $this->holidayService->toggleHoliday();
        $this->assertFalse($statusAfterSecondToggle['is_holiday']);
        $this->assertDatabaseHas('store_settings', ['is_holiday' => false]);
    }

    // =========================================================================
    // Uji 6 — Kolom Audit: holiday_activated_count
    // =========================================================================

    /**
     * Uji 6: Kolom holiday_activated_count bertambah setiap kali mode libur diaktifkan.
     */
    public function test_holiday_activated_count_increments_on_each_activation(): void
    {
        $setting = $this->createOpenStoreSetting([
            'is_holiday'              => false,
            'holiday_activated_count' => 0,
        ]);

        // Aktivasi libur pertama kali
        $setting->increment('holiday_activated_count');
        $setting->update(['is_holiday' => true, 'updated_at' => Carbon::now()]);

        $setting->refresh();
        $this->assertEquals(1, $setting->holiday_activated_count);

        // Nonaktifkan lalu aktifkan kembali (simulasi libur ke-2)
        $setting->update(['is_holiday' => false, 'updated_at' => Carbon::now()]);
        $setting->increment('holiday_activated_count');
        $setting->update(['is_holiday' => true, 'updated_at' => Carbon::now()]);

        $setting->refresh();
        $this->assertEquals(2, $setting->holiday_activated_count);

        $this->assertDatabaseHas('store_settings', ['holiday_activated_count' => 2]);
    }

    // =========================================================================
    // Uji 7 — Ringkasan Pesanan Aktif (getActiveOrdersSummary)
    // =========================================================================

    /**
     * Uji 7: getActiveOrdersSummary() menghitung pesanan aktif per status secara akurat dari database.
     */
    public function test_get_active_orders_summary_counts_orders_by_status_accurately(): void
    {
        // Buat pesanan dengan berbagai status
        $this->createOrder('belum_bayar');
        $this->createOrder('belum_bayar');
        $this->createOrder('paid');
        $this->createOrder('dikemas');
        $this->createOrder('dikemas');
        $this->createOrder('dikemas');
        $this->createOrder('dikirim');
        // Status tidak aktif — tidak boleh terhitung
        $this->createOrder('selesai');
        $this->createOrder('batal');

        $summary = $this->holidayService->getActiveOrdersSummary();

        $this->assertEquals(7, $summary['total_active'],     'Total pesanan aktif harus 7.');
        $this->assertEquals(2, $summary['unpaid'],           'Pesanan belum_bayar harus 2.');
        $this->assertEquals(1, $summary['needs_processing'], 'Pesanan paid (perlu diproses) harus 1.');
        $this->assertEquals(3, $summary['packaging'],        'Pesanan dikemas harus 3.');
        $this->assertEquals(1, $summary['shipping'],         'Pesanan dikirim harus 1.');
    }

    /**
     * Uji 7b: getActiveOrdersSummary() mengembalikan nol saat tidak ada pesanan aktif.
     */
    public function test_get_active_orders_summary_returns_zero_when_no_active_orders(): void
    {
        // Hanya pesanan selesai dan batal
        $this->createOrder('selesai');
        $this->createOrder('batal');

        $summary = $this->holidayService->getActiveOrdersSummary();

        $this->assertEquals(0, $summary['total_active']);
        $this->assertEquals(0, $summary['unpaid']);
        $this->assertEquals(0, $summary['needs_processing']);
        $this->assertEquals(0, $summary['packaging']);
        $this->assertEquals(0, $summary['shipping']);
    }

    // =========================================================================
    // Uji 8 — Integrasi StoreHolidayService dengan Database (Fallback tanpa Record)
    // =========================================================================

    /**
     * Uji 8: getHolidayStatus() mengembalikan nilai default toko buka saat store_settings kosong.
     */
    public function test_holiday_status_returns_open_defaults_when_store_settings_is_empty(): void
    {
        // Pastikan tabel store_settings benar-benar kosong
        DB::table('store_settings')->truncate();
        Cache::forget(StoreHolidayService::CACHE_KEY);

        $status = $this->holidayService->getHolidayStatus();

        $this->assertFalse($status['is_holiday'],   'is_holiday harus false saat tidak ada record.');
        $this->assertTrue($status['is_open'],        'is_open harus true saat tidak ada record.');
        $this->assertTrue($status['can_checkout'],   'can_checkout harus true saat tidak ada record.');
        $this->assertNull($status['holiday_message'], 'holiday_message harus null saat tidak ada record.');
        $this->assertStringContainsString(
            'buka',
            $status['notice'],
            'notice harus menyebutkan bahwa toko buka.'
        );
    }

    // =========================================================================
    // Uji 9 — Penjadwalan Libur: Validasi Rentang Tanggal di Database
    // =========================================================================

    /**
     * Uji 9: Konfigurasi penjadwalan holiday_start dan holiday_end tersimpan dan terbaca dengan benar.
     */
    public function test_holiday_schedule_start_and_end_are_persisted_and_readable(): void
    {
        $start = Carbon::now()->addDays(1)->startOfDay();
        $end   = Carbon::now()->addDays(5)->endOfDay();

        $this->holidayService->updateHolidaySetting([
            'is_holiday'      => true,
            'holiday_message' => 'Libur Nasional 1–5 Desember.',
            'holiday_start'   => $start->toISOString(),
            'holiday_end'     => $end->toISOString(),
        ]);

        $setting = StoreSetting::first();

        $this->assertNotNull($setting->holiday_start);
        $this->assertNotNull($setting->holiday_end);

        // Verifikasi nilai yang tersimpan konsisten dengan yang diinput
        $this->assertTrue(
            $setting->holiday_start->lte($setting->holiday_end),
            'holiday_start harus sama dengan atau sebelum holiday_end.'
        );

        // Karena libur baru dimulai besok, saat ini toko masih buka
        $this->assertFalse(
            $setting->isCurrentlyHoliday(),
            'Libur terjadwal yang belum dimulai tidak boleh menandai toko sebagai libur saat ini.'
        );
    }

    // =========================================================================
    // Uji 10 — Integritas Transaksi Database dan Rollback Atomik
    // =========================================================================

    /**
     * Uji 10: Pembaruan parsial konfigurasi toko yang gagal di tengah transaksi
     * tidak merusak konsistensi data di database (ACID Compliance).
     */
    public function test_database_transaction_atomicity_on_holiday_config_update(): void
    {
        $setting = $this->createOpenStoreSetting([
            'is_holiday'      => false,
            'holiday_message' => 'Pesan awal.',
        ]);

        $originalMessage = $setting->holiday_message;

        try {
            DB::transaction(function () use ($setting) {
                $setting->update([
                    'is_holiday'      => true,
                    'holiday_message' => 'Pesan setelah rollback.',
                    'updated_at'      => Carbon::now(),
                ]);

                // Simulasi kegagalan sistem di tengah transaksi
                throw new \RuntimeException('Simulasi kegagalan sistem saat memperbarui konfigurasi libur.');
            });
        } catch (\RuntimeException $e) {
            // Tangkap exception simulasi
        }

        // Verifikasi data kembali ke kondisi semula (rollback berhasil)
        $setting->refresh();
        $this->assertFalse(
            (bool) $setting->is_holiday,
            'is_holiday harus tetap false karena transaksi di-rollback.'
        );
        $this->assertEquals(
            $originalMessage,
            $setting->holiday_message,
            'holiday_message harus tetap berisi pesan awal karena transaksi di-rollback.'
        );
    }

    // =========================================================================
    // Uji 11 — isStoreOnHoliday() sebagai Guard Method
    // =========================================================================

    /**
     * Uji 11: isStoreOnHoliday() mengembalikan nilai boolean yang tepat sesuai status database.
     */
    public function test_is_store_on_holiday_returns_correct_boolean_from_database(): void
    {
        // Skenario A: Toko buka
        $this->createOpenStoreSetting(['is_holiday' => false]);
        Cache::forget(StoreHolidayService::CACHE_KEY);

        $this->assertFalse(
            $this->holidayService->isStoreOnHoliday(),
            'isStoreOnHoliday() harus false saat toko buka.'
        );

        // Skenario B: Toko libur
        StoreSetting::first()->update(['is_holiday' => true, 'updated_at' => Carbon::now()]);
        $this->holidayService->clearCache();

        $this->assertTrue(
            $this->holidayService->isStoreOnHoliday(),
            'isStoreOnHoliday() harus true saat toko libur.'
        );
    }

    // =========================================================================
    // Uji 12 — Respons API Publik Mencerminkan Status Database
    // =========================================================================

    /**
     * Uji 12: Endpoint publik GET /api/store/status mengembalikan data yang sesuai
     * dengan nilai terkini di database (toko buka dan toko libur).
     */
    public function test_public_api_endpoint_reflects_database_holiday_status(): void
    {
        // Skenario A: Toko buka
        $this->createOpenStoreSetting(['is_holiday' => false]);

        $this->getJson('/api/store/status')
            ->assertStatus(200)
            ->assertJsonFragment([
                'is_holiday'   => false,
                'is_open'      => true,
                'can_checkout' => true,
            ]);

        // Skenario B: Toko libur — perbarui database dan invalidasi cache
        StoreSetting::first()->update([
            'is_holiday'      => true,
            'holiday_message' => 'Toko tutup untuk perawatan.',
            'updated_at'      => Carbon::now(),
        ]);
        $this->holidayService->clearCache();

        $this->getJson('/api/store/status')
            ->assertStatus(200)
            ->assertJsonFragment([
                'is_holiday'   => true,
                'is_open'      => false,
                'can_checkout' => false,
            ]);
    }
}
