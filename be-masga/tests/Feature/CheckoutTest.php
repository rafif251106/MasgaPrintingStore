<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Address;
use App\Models\Category;
use App\Models\DesignTemplate;
use App\Models\DesignFile;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Shipment;
use App\Models\StoreSetting;
use App\Models\User;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Mockery;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private string $token;
    private ProductVariant $variant;
    private Address $address;
    private DesignTemplate $template;
    private DesignFile $designFile;
    private array $snapParams = [];

    protected function setUp(): void
    {
        parent::setUp();

        $midtrans = Mockery::mock(MidtransService::class);
        $midtrans->shouldReceive('createSnapTransaction')->andReturnUsing(function (array $params): array {
            $this->snapParams = $params;

            return [
                'success' => true,
                'snap_token' => 'sandbox-snap-token',
                'redirect_url' => 'https://app.sandbox.midtrans.com/snap/v2/vtweb/sandbox-snap-token',
            ];
        });
        $this->app->instance(MidtransService::class, $midtrans);

        $this->user = User::factory()->create([
            'email' => 'buyer@test.com',
            'role'  => 'pembeli',
        ]);

        $this->token = $this->user->createToken('test-token')->plainTextToken;
        $this->address = Address::create([
            'user_id' => $this->user->id,
            'label' => 'Rumah',
            'recipient_name' => 'Budi Santoso',
            'phone' => '081234567890',
            'province' => 'DKI Jakarta',
            'city' => 'Jakarta',
            'district' => 'Gambir',
            'sub_district' => 'Gambir',
            'postal_code' => '10110',
            'full_address' => 'Jl. Contoh No. 123',
            'is_default' => true,
        ]);

        $category = Category::firstOrCreate(['slug' => 'stiker-die-cut'], [
            'name' => 'Stiker Die Cut',
            'slug' => 'stiker-die-cut',
        ]);

        $product = Product::firstOrCreate([
            'category_id' => $category->id,
            'name'        => 'Test Product',
        ], [
            'description' => 'Test product description',
            'image_url'   => 'https://example.com/product.svg',
            'is_active'   => true,
        ]);

        $this->variant = $product->variants()->firstOrCreate([
            'size_label'  => '5 x 5 cm',
        ], [
            'width_mm'     => 50,
            'height_mm'    => 50,
            'weight_gram'  => 2,
            'price'        => 25000,
            'cost_price'   => 15000,
            'stock'        => 300,
            'is_active'    => true,
        ]);

        $this->template = DesignTemplate::firstOrCreate([
            'product_id' => $product->id,
            'name'       => 'Template Default',
        ], [
            'image_url'  => 'https://example.com/template.svg',
            'is_active'  => true,
        ]);

        $this->designFile = DesignFile::firstOrCreate([
            'user_id'       => $this->user->id,
            'original_name' => 'design.jpg',
            'file_path'     => 'designs/user_1/design.jpg',
            'file_type'     => 'jpg',
            'file_size_kb'  => 500,
        ], [
            'uploaded_at' => now(),
        ]);
    }

    // ─── POST /api/checkout/shipping-cost ──────────────────────────

    public function test_user_can_calculate_shipping_cost(): void
    {
        $response = $this->withToken($this->token)->postJson('/api/checkout/shipping-cost', [
            'origin_city'          => 'Bandung',
            'origin_postal_code'   => '40135',
            'destination_city'     => 'Jakarta',
            'destination_postal_code' => '10110',
            'weight_gram'          => 500,
            'courier'              => 'jne',
            'service'              => 'REG',
        ]);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonStructure([
                'data' => [
                    'courier', 'service', 'origin_city', 'destination_city',
                    'weight_gram', 'estimated_cost', 'estimated_days',
                    'is_holiday', 'holiday_message', 'note',
                ],
            ]);
    }

    public function test_calculate_shipping_cost_same_city_discount(): void
    {
        $response = $this->withToken($this->token)->postJson('/api/checkout/shipping-cost', [
            'origin_city'          => 'Bandung',
            'origin_postal_code'   => '40135',
            'destination_city'     => 'Bandung',
            'destination_postal_code' => '40135',
            'weight_gram'          => 500,
            'courier'              => 'jne',
            'service'              => 'REG',
        ]);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);
    }

    public function test_calculate_shipping_cost_validates_required_fields(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/checkout/shipping-cost', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'origin_city', 'origin_postal_code', 'destination_city',
                'destination_postal_code', 'weight_gram', 'courier', 'service',
            ]);
    }

    public function test_unauthenticated_cannot_calculate_shipping_cost(): void
    {
        $this->postJson('/api/checkout/shipping-cost', [])
            ->assertStatus(401);
    }

    // ─── POST /api/checkout ────────────────────────────────────────

    public function test_user_can_create_order_from_cart(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);

        CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 2,
            'created_at'       => now(),
        ]);

        $response = $this->withToken($this->token)->postJson('/api/checkout', [
            'address_id'         => $this->address->id,
            'recipient_name'     => 'Budi Santoso',
            'recipient_phone'    => '081234567890',
            'shipping_address'   => 'Jl. Contoh No. 123',
            'city'               => 'Jakarta',
            'province'           => 'DKI Jakarta',
            'postal_code'        => '10110',
            'courier'            => 'jne',
            'service'            => 'REG',
            'note'               => 'Tolong dikemas rapi.',
            'payment_method'     => 'qris',
        ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success'])
            ->assertJsonStructure([
                'data' => [
                    'order_number', 'order_id', 'status', 'grand_total',
                    'expires_at', 'payment',
                ],
            ]);

        $this->assertSame(['other_qris'], $this->snapParams['enabled_payments']);

        $this->assertDatabaseHas('orders', [
            'user_id'    => $this->user->id,
            'status'     => 'belum_bayar',
            'note'       => 'Tolong dikemas rapi.',
        ]);

        $this->assertDatabaseHas('order_items', [
            'order_id'      => Order::first()->id,
            'variant_id'    => $this->variant->id,
            'quantity'      => 2,
        ]);

        $this->assertDatabaseHas('shipments', [
            'order_id'      => Order::first()->id,
            'recipient_name'=> 'Budi Santoso',
            'courier'       => 'jne',
        ]);

        $this->assertDatabaseHas('payments', [
            'order_id'   => Order::first()->id,
            'method'     => 'qris',
            'status'     => 'pending',
        ]);

        // Cart should be cleared
        $this->assertDatabaseMissing('cart_items', ['cart_id' => $cart->id]);
    }

    public function test_virtual_account_checkout_limits_midtrans_to_the_selected_bank(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);
        CartItem::create([
            'cart_id' => $cart->id,
            'variant_id' => $this->variant->id,
            'design_type' => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id' => null,
            'quantity' => 1,
            'created_at' => now(),
        ]);

        $this->withToken($this->token)->postJson('/api/checkout', [
            'address_id' => $this->address->id,
            'recipient_name' => 'Budi Santoso',
            'recipient_phone' => '081234567890',
            'shipping_address' => 'Jl. Contoh No. 123',
            'city' => 'Jakarta',
            'province' => 'DKI Jakarta',
            'postal_code' => '10110',
            'courier' => 'jne',
            'service' => 'REG',
            'payment_method' => 'va',
            'payment_bank' => 'mandiri',
        ])->assertCreated();

        $this->assertSame(['echannel'], $this->snapParams['enabled_payments']);
        $this->assertDatabaseHas('payments', [
            'method' => 'va',
            'bank' => 'mandiri',
        ]);
    }

    public function test_checkout_requires_non_empty_cart(): void
    {
        $response = $this->withToken($this->token)->postJson('/api/checkout', [
            'address_id'         => $this->address->id,
            'recipient_name'     => 'Budi Santoso',
            'recipient_phone'    => '081234567890',
            'shipping_address'   => 'Jl. Contoh No. 123',
            'city'               => 'Jakarta',
            'province'           => 'DKI Jakarta',
            'postal_code'        => '10110',
            'courier'            => 'jne',
            'service'            => 'REG',
            'payment_method'     => 'qris',
        ]);

        $response->assertStatus(422)
            ->assertJson(['status' => 'error']);
    }

    public function test_checkout_validates_required_fields(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);

        CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'address_id', 'recipient_name', 'recipient_phone', 'shipping_address',
                'city', 'province', 'postal_code', 'courier', 'service',
                'payment_method',
            ]);
    }

    public function test_checkout_rejects_address_owned_by_another_user(): void
    {
        $otherAddress = Address::factory()->create();

        $this->withToken($this->token)
            ->postJson('/api/checkout', ['address_id' => $otherAddress->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['address_id']);
    }

    public function test_checkout_validates_phone_format(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);

        CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout', [
                'address_id'         => $this->address->id,
                'recipient_name'     => 'Budi Santoso',
                'recipient_phone'    => 'invalid',
                'shipping_address'   => 'Jl. Contoh No. 123',
                'city'               => 'Jakarta',
                'province'           => 'DKI Jakarta',
                'postal_code'        => '10110',
                'courier'            => 'jne',
                'service'            => 'REG',
                'payment_method'     => 'qris',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['recipient_phone']);
    }

    public function test_checkout_validates_postal_code_format(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);

        CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout', [
                'address_id'         => $this->address->id,
                'recipient_name'     => 'Budi Santoso',
                'recipient_phone'    => '081234567890',
                'shipping_address'   => 'Jl. Contoh No. 123',
                'city'               => 'Jakarta',
                'province'           => 'DKI Jakarta',
                'postal_code'        => 'ABC12',
                'courier'            => 'jne',
                'service'            => 'REG',
                'payment_method'     => 'qris',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['postal_code']);
    }

    public function test_checkout_with_va_payment_method(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);

        CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout', [
                'address_id'         => $this->address->id,
                'recipient_name'     => 'Budi Santoso',
                'recipient_phone'    => '081234567890',
                'shipping_address'   => 'Jl. Contoh No. 123',
                'city'               => 'Jakarta',
                'province'           => 'DKI Jakarta',
                'postal_code'        => '10110',
                'courier'            => 'jne',
                'service'            => 'REG',
                'payment_method'     => 'va',
                'payment_bank'       => 'bca',
            ])
            ->assertStatus(201);

        $this->assertDatabaseHas('payments', [
            'method' => 'va',
            'bank'   => 'bca',
        ]);
    }

    public function test_unauthenticated_cannot_checkout(): void
    {
        $this->postJson('/api/checkout', [])
            ->assertStatus(401);
    }

    // ─── GET /api/checkout ─────────────────────────────────────────

    public function test_user_can_list_own_orders(): void
    {
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 25000,
            'shipping_cost'=> 30000,
            'grand_total'  => 55000,
            'expires_at'   => now()->addDay(),
        ]);

        OrderItem::create([
            'order_id'        => $order->id,
            'variant_id'      => $this->variant->id,
            'product_name'    => 'Test Product',
            'size_label'      => '5 x 5 cm',
            'design_type'     => 'template',
            'quantity'        => 1,
            'unit_price'      => 25000,
            'unit_cost'       => 15000,
            'discount_amount' => 0,
            'subtotal'        => 25000,
        ]);

        $otherUser = User::factory()->create();
        Order::create([
            'order_number' => 'ORD-20261109-XYZZY',
            'user_id'      => $otherUser->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 10000,
            'shipping_cost'=> 20000,
            'grand_total'  => 30000,
            'expires_at'   => now()->addDay(),
        ]);

        $response = $this->withToken($this->token)->getJson('/api/checkout');

        $response->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonCount(1, 'data');
    }

    public function test_unauthenticated_cannot_list_orders(): void
    {
        $this->getJson('/api/checkout')->assertStatus(401);
    }

    // ─── GET /api/checkout/{id} ────────────────────────────────────

    public function test_user_can_view_own_order(): void
    {
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 25000,
            'shipping_cost'=> 30000,
            'grand_total'  => 55000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->withToken($this->token)
            ->getJson('/api/checkout/' . $order->id)
            ->assertStatus(200)
            ->assertJson(['status' => 'success', 'data' => ['id' => $order->id]]);
    }

    public function test_user_cannot_view_other_users_order(): void
    {
        $otherUser = User::factory()->create();
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $otherUser->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 10000,
            'shipping_cost'=> 20000,
            'grand_total'  => 30000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->withToken($this->token)
            ->getJson('/api/checkout/' . $order->id)
            ->assertStatus(404);
    }

    public function test_order_not_found_returns_404(): void
    {
        $this->withToken($this->token)
            ->getJson('/api/checkout/99999')
            ->assertStatus(404);
    }

    // ─── POST /api/checkout/{id}/note ─────────────────────────────

    public function test_user_can_add_note_to_order(): void
    {
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 25000,
            'shipping_cost'=> 30000,
            'grand_total'  => 55000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout/' . $order->id . '/note', [
                'note' => 'Tolong dikemas dengan hati-hati.',
            ])
            ->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonFragment(['note' => 'Tolong dikemas dengan hati-hati.']);

        $this->assertDatabaseHas('orders', [
            'id'    => $order->id,
            'note'  => 'Tolong dikemas dengan hati-hati.',
        ]);
    }

    public function test_user_cannot_add_note_to_other_users_order(): void
    {
        $otherUser = User::factory()->create();
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $otherUser->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 10000,
            'shipping_cost'=> 20000,
            'grand_total'  => 30000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout/' . $order->id . '/note', [
                'note' => 'Ini catatan dari pembeli lain.',
            ])
            ->assertStatus(404);
    }

    public function test_add_note_validates_required_field(): void
    {
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 25000,
            'shipping_cost'=> 30000,
            'grand_total'  => 55000,
            'expires_at'   => now()->addDay(),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/checkout/' . $order->id . '/note', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['note']);
    }

    // ─── GET /api/checkout/{id}/payment ────────────────────────────

    public function test_user_can_view_order_payment(): void
    {
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $this->user->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 25000,
            'shipping_cost'=> 30000,
            'grand_total'  => 55000,
            'expires_at'   => now()->addDay(),
        ]);

        Payment::create([
            'order_id'      => $order->id,
            'method'        => 'qris',
            'gateway_ref'   => 'PAY-ABC123',
            'amount'        => 55000,
            'status'        => 'pending',
            'qr_string'     => 'QRIS://test',
            'expires_at'    => now()->addDay(),
            'created_at'    => now(),
        ]);

        $this->withToken($this->token)
            ->getJson('/api/checkout/' . $order->id . '/payment')
            ->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonFragment(['method' => 'qris', 'amount' => '55000.00']);
    }

    public function test_user_cannot_view_other_users_payment(): void
    {
        $otherUser = User::factory()->create();
        $order = Order::create([
            'order_number' => 'ORD-20261109-ABCDEF',
            'user_id'      => $otherUser->id,
            'status'       => 'belum_bayar',
            'subtotal'     => 10000,
            'shipping_cost'=> 20000,
            'grand_total'  => 30000,
            'expires_at'   => now()->addDay(),
        ]);

        Payment::create([
            'order_id'      => $order->id,
            'method'        => 'qris',
            'gateway_ref'   => 'PAY-XYZ789',
            'amount'        => 30000,
            'status'        => 'pending',
            'expires_at'    => now()->addDay(),
            'created_at'    => now(),
        ]);

        $this->withToken($this->token)
            ->getJson('/api/checkout/' . $order->id . '/payment')
            ->assertStatus(404);
    }
}
