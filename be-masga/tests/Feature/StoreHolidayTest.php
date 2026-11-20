<?php

namespace Tests\Feature;

use App\Models\Address;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\StoreHolidayService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

class StoreHolidayTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $customer;
    protected string $adminToken;
    protected string $customerToken;
    protected ProductVariant $variant;
    protected Address $address;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Setup Admin (penjual)
        $this->admin = User::factory()->create([
            'email' => 'admin.printing@masgaprinting.com',
            'role'  => 'penjual',
        ]);
        $this->adminToken = $this->admin->createToken('admin-test-token')->plainTextToken;

        // 2. Setup Customer (pembeli)
        $this->customer = User::factory()->create([
            'email' => 'customer.test@example.com',
            'role'  => 'pembeli',
        ]);
        $this->customerToken = $this->customer->createToken('customer-test-token')->plainTextToken;

        // 3. Setup Master Data Produk & Varian untuk Uji Transaksi
        $category = Category::create([
            'name' => 'Stiker Vinyl',
            'slug' => 'stiker-vinyl',
        ]);

        $product = Product::create([
            'category_id' => $category->id,
            'name'        => 'Stiker Vinyl Matte A3+',
            'slug'        => 'stiker-vinyl-matte-a3',
            'description' => 'Stiker vinyl matte berkualitas tinggi.',
            'is_active'   => true,
        ]);

        $this->variant = ProductVariant::create([
            'product_id'   => $product->id,
            'size_label'   => 'A3+',
            'width_mm'     => 329,
            'height_mm'    => 483,
            'price'        => 25000,
            'cost_price'   => 15000,
            'stock'        => 500,
            'weight_gram'  => 50,
            'is_active'    => true,
        ]);

        // 4. Setup Alamat Pengiriman Customer
        $this->address = Address::create([
            'user_id'        => $this->customer->id,
            'label'          => 'Rumah',
            'recipient_name' => 'Budi Santoso',
            'phone'          => '081234567890',
            'full_address'   => 'Jl. Dago Asri No. 15',
            'city'           => 'Bandung',
            'district'       => 'Coblong',
            'province'       => 'Jawa Barat',
            'postal_code'    => '40135',
            'is_default'     => true,
        ]);

        // 5. Bersihkan cache sebelum setiap pengujian
        Cache::forget(StoreHolidayService::CACHE_KEY);
    }

    /**
     * Uji 1: Pengguna publik dapat memeriksa status toko saat toko BUKA.
     */
    public function test_public_user_can_get_store_status_when_store_is_open(): void
    {
        StoreSetting::create([
            'is_holiday'        => false,
            'holiday_message'   => null,
            'auto_cancel_hours' => 24,
            'updated_at'        => Carbon::now(),
        ]);

        $response = $this->getJson('/api/store/status');

        $response->assertStatus(200)
            ->assertJson([
                'status'  => 'success',
                'message' => 'Status operasional toko berhasil diambil.',
                'data'    => [
                    'is_holiday'   => false,
                    'is_open'      => true,
                    'can_checkout' => true,
                ],
            ]);
    }

    /**
     * Uji 2: Pengguna publik dapat memeriksa status toko saat toko LIBUR.
     */
    public function test_public_user_can_get_store_status_when_store_is_holiday(): void
    {
        StoreSetting::create([
            'is_holiday'        => true,
            'holiday_message'   => 'Workshop tutup untuk libur Idul Fitri hingga 25 Nov 2026.',
            'auto_cancel_hours' => 24,
            'updated_at'        => Carbon::now(),
        ]);

        $response = $this->getJson('/api/store/status');

        $response->assertStatus(200)
            ->assertJson([
                'status'  => 'success',
                'data'    => [
                    'is_holiday'        => true,
                    'is_open'           => false,
                    'can_checkout'      => false,
                    'holiday_message'   => 'Workshop tutup untuk libur Idul Fitri hingga 25 Nov 2026.',
                    'effective_message' => 'Workshop tutup untuk libur Idul Fitri hingga 25 Nov 2026.',
                ],
            ]);

        // Alias rute /api/store-settings/holiday juga harus mengembalikan data yang sama
        $aliasResponse = $this->getJson('/api/store-settings/holiday');
        $aliasResponse->assertStatus(200)
            ->assertJsonPath('data.is_holiday', true);
    }

    /**
     * Uji 3: Akses endpoint admin oleh pengguna tanpa autentikasi ditolak (401).
     */
    public function test_unauthenticated_user_cannot_access_admin_holiday_endpoints(): void
    {
        $this->getJson('/api/admin/store-settings/holiday')->assertStatus(401);
        $this->putJson('/api/admin/store-settings/holiday', ['is_holiday' => true])->assertStatus(401);
        $this->postJson('/api/admin/store-settings/holiday/toggle')->assertStatus(401);
    }

    /**
     * Uji 4: Akses endpoint admin oleh customer (role pembeli) ditolak (403 Forbidden).
     */
    public function test_regular_customer_cannot_access_admin_holiday_endpoints(): void
    {
        $this->withToken($this->customerToken)
            ->getJson('/api/admin/store-settings/holiday')
            ->assertStatus(403);

        $this->withToken($this->customerToken)
            ->putJson('/api/admin/store-settings/holiday', ['is_holiday' => true])
            ->assertStatus(403);

        $this->withToken($this->customerToken)
            ->postJson('/api/admin/store-settings/holiday/toggle')
            ->assertStatus(403);
    }

    /**
     * Uji 5: Admin dapat melihat pengaturan toko libur beserta ringkasan pesanan aktif.
     */
    public function test_admin_can_view_holiday_settings_and_active_orders_summary(): void
    {
        StoreSetting::create([
            'is_holiday'        => false,
            'holiday_message'   => 'Pesan lama',
            'auto_cancel_hours' => 24,
        ]);

        // Buat pesanan aktif untuk memeriksa agregasi active_orders_summary
        Order::create([
            'order_number' => 'ORD-TEST-001',
            'user_id'      => $this->customer->id,
            'status'       => 'dikemas',
            'subtotal'     => 50000,
            'grand_total'  => 55000,
        ]);

        $response = $this->withToken($this->adminToken)
            ->getJson('/api/admin/store-settings/holiday');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data'   => [
                    'is_holiday' => false,
                    'is_open'    => true,
                    'active_orders_summary' => [
                        'packaging' => 1,
                    ],
                ],
            ]);
    }

    /**
     * Uji 6: Admin dapat memperbarui pengaturan toko libur dengan pesan kustom.
     */
    public function test_admin_can_update_holiday_settings_to_holiday_mode(): void
    {
        $response = $this->withToken($this->adminToken)
            ->putJson('/api/admin/store-settings/holiday', [
                'is_holiday'      => true,
                'holiday_message' => 'Workshop Masga Printing sedang maintenance mesin cetak.',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'status'  => 'success',
                'data'    => [
                    'is_holiday'        => true,
                    'is_open'           => false,
                    'can_checkout'      => false,
                    'holiday_message'   => 'Workshop Masga Printing sedang maintenance mesin cetak.',
                ],
            ]);

        $this->assertDatabaseHas('store_settings', [
            'is_holiday'      => true,
            'holiday_message' => 'Workshop Masga Printing sedang maintenance mesin cetak.',
        ]);

        // Pastikan cache langsung terbarui untuk publik
        $publicCheck = $this->getJson('/api/store/status');
        $publicCheck->assertStatus(200)->assertJsonPath('data.is_holiday', true);
    }

    /**
     * Uji 7: Admin dapat mengatur rentang waktu libur (jadwal mulai dan selesai).
     */
    public function test_admin_can_update_holiday_settings_with_schedule(): void
    {
        $startDate = Carbon::now()->addDay()->startOfDay()->toISOString();
        $endDate = Carbon::now()->addDays(5)->endOfDay()->toISOString();

        $response = $this->withToken($this->adminToken)
            ->putJson('/api/admin/store-settings/holiday', [
                'is_holiday'      => true,
                'holiday_message' => 'Libur terjadwal akhir pekan.',
                'holiday_start'   => $startDate,
                'holiday_end'     => $endDate,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success');

        $setting = StoreSetting::first();
        $this->assertNotNull($setting->holiday_start);
        $this->assertNotNull($setting->holiday_end);
    }

    /**
     * Uji 8: Validasi input: format tanggal akhir tidak boleh mendahului tanggal mulai.
     */
    public function test_admin_cannot_set_invalid_holiday_schedule(): void
    {
        $startDate = Carbon::now()->addDays(5)->toISOString();
        $endDate = Carbon::now()->addDays(2)->toISOString(); // Lebih awal dari start

        $response = $this->withToken($this->adminToken)
            ->putJson('/api/admin/store-settings/holiday', [
                'is_holiday'    => true,
                'holiday_start' => $startDate,
                'holiday_end'   => $endDate,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['holiday_end']);
    }

    /**
     * Uji 9: Admin dapat menggunakan endpoint toggle cepat untuk mengubah status toko.
     */
    public function test_admin_can_toggle_holiday_mode_with_one_action(): void
    {
        StoreSetting::create([
            'is_holiday'        => false,
            'holiday_message'   => null,
            'auto_cancel_hours' => 24,
        ]);

        // 1. Toggle pertama: dari Buka -> Libur
        $toggleOn = $this->withToken($this->adminToken)
            ->postJson('/api/admin/store-settings/holiday/toggle', [
                'holiday_message' => 'Toko mendadak libur darurat.',
            ]);

        $toggleOn->assertStatus(200)
            ->assertJsonPath('data.is_holiday', true)
            ->assertJsonPath('data.holiday_message', 'Toko mendadak libur darurat.');

        // 2. Toggle kedua: dari Libur -> Buka
        $toggleOff = $this->withToken($this->adminToken)
            ->postJson('/api/admin/store-settings/holiday/toggle');

        $toggleOff->assertStatus(200)
            ->assertJsonPath('data.is_holiday', false);
    }

    /**
     * Uji 10: Pembeli TIDAK BISA checkout saat mode toko libur aktif (Proteksi Inti PPL-14A).
     */
    public function test_customer_cannot_checkout_when_store_is_on_holiday(): void
    {
        // 1. Aktifkan mode libur toko
        StoreSetting::create([
            'is_holiday'        => true,
            'holiday_message'   => 'Mohon maaf, workshop percetakan sedang libur operasional.',
            'auto_cancel_hours' => 24,
            'updated_at'        => Carbon::now(),
        ]);

        // 2. Siapkan keranjang belanja pembeli
        $cart = Cart::create(['user_id' => $this->customer->id]);
        $cartItem = CartItem::create([
            'cart_id'     => $cart->id,
            'variant_id'  => $this->variant->id,
            'quantity'    => 2,
            'design_type' => 'template',
        ]);

        // 3. Pembeli mencoba checkout saat toko libur
        $response = $this->withToken($this->customerToken)
            ->postJson('/api/checkout', [
                'address_id'       => $this->address->id,
                'recipient_name'   => $this->address->recipient_name,
                'recipient_phone'  => $this->address->phone,
                'shipping_address' => $this->address->full_address,
                'city'             => $this->address->city,
                'province'         => $this->address->province,
                'postal_code'      => $this->address->postal_code,
                'courier'          => 'jne',
                'service'          => 'REG',
                'payment_method'   => 'qris',
            ]);

        // 4. Verifikasi penolakan transaksi dengan kode error standar STORE_ON_HOLIDAY
        $response->assertStatus(422)
            ->assertJson([
                'status'     => 'error',
                'error_code' => 'STORE_ON_HOLIDAY',
                'message'    => 'Mohon maaf, workshop percetakan sedang libur operasional.',
                'data'       => [
                    'is_holiday' => true,
                ],
            ]);

        // 5. Pastikan TIDAK ADA pesanan yang tercipta di database
        $this->assertEquals(0, Order::count());

        // 6. Pastikan keranjang belanja pembeli TIDAK terhapus
        $this->assertDatabaseHas('cart_items', [
            'id' => $cartItem->id,
        ]);
    }

    /**
     * Uji 11: Pembeli DAPAT checkout dengan normal saat toko BUKA.
     */
    public function test_customer_can_checkout_when_store_is_open(): void
    {
        StoreSetting::create([
            'is_holiday'        => false,
            'auto_cancel_hours' => 24,
            'updated_at'        => Carbon::now(),
        ]);

        $cart = Cart::create(['user_id' => $this->customer->id]);
        CartItem::create([
            'cart_id'     => $cart->id,
            'variant_id'  => $this->variant->id,
            'quantity'    => 1,
            'design_type' => 'template',
        ]);

        $response = $this->withToken($this->customerToken)
            ->postJson('/api/checkout', [
                'address_id'       => $this->address->id,
                'recipient_name'   => $this->address->recipient_name,
                'recipient_phone'  => $this->address->phone,
                'shipping_address' => $this->address->full_address,
                'city'             => $this->address->city,
                'province'         => $this->address->province,
                'postal_code'      => $this->address->postal_code,
                'courier'          => 'jne',
                'service'          => 'REG',
                'payment_method'   => 'qris',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
            ]);

        $this->assertEquals(1, Order::count());
    }

    /**
     * Uji 12: Kalkulasi ongkos kirim menyertakan notifikasi libur toko dan penyesuaian estimasi hari.
     */
    public function test_shipping_cost_calculation_reflects_holiday_delay(): void
    {
        StoreSetting::create([
            'is_holiday'        => true,
            'holiday_message'   => 'Libur percetakan, pengiriman tertunda.',
            'auto_cancel_hours' => 24,
        ]);

        $response = $this->withToken($this->customerToken)
            ->postJson('/api/checkout/shipping-cost', [
                'origin_city'             => 'Bandung',
                'origin_postal_code'      => '40135',
                'destination_city'        => 'Jakarta',
                'destination_postal_code' => '10110',
                'weight_gram'             => 500,
                'courier'                 => 'jne',
                'service'                 => 'REG',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data'   => [
                    'is_holiday'      => true,
                    'holiday_message' => 'Libur percetakan, pengiriman tertunda.',
                ],
            ]);
    }

    /**
     * Uji 13: Endpoint Beranda (GET /api/home) menyajikan data status libur toko secara terpadu.
     */
    public function test_home_api_reflects_holiday_status(): void
    {
        StoreSetting::create([
            'is_holiday'        => true,
            'holiday_message'   => 'Pemberitahuan libur beranda.',
            'auto_cancel_hours' => 24,
            'updated_at'        => Carbon::now(),
        ]);

        $response = $this->getJson('/api/home');

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data'   => [
                    'store' => [
                        'is_holiday'      => true,
                        'is_open'         => false,
                        'can_checkout'    => false,
                        'holiday_message' => 'Pemberitahuan libur beranda.',
                    ],
                ],
            ]);
    }
}
