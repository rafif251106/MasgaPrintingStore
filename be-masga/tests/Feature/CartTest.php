<?php

namespace Tests\Feature;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\DesignFile;
use App\Models\DesignTemplate;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private string $token;
    private Product $product;
    private ProductVariant $variant;
    private DesignTemplate $template;
    private DesignFile $designFile;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'email' => 'buyer@test.com',
            'role'  => 'pembeli',
        ]);

        $this->token = $this->user->createToken('test-token')->plainTextToken;

        $category = Category::firstOrCreate(['slug' => 'stiker-die-cut'], [
            'name' => 'Stiker Die Cut',
            'slug' => 'stiker-die-cut',
        ]);

        $this->product = Product::firstOrCreate([
            'category_id' => $category->id,
            'name'        => 'Test Product',
        ], [
            'description' => 'Test product description',
            'image_url'   => 'https://example.com/product.svg',
            'is_active'   => true,
        ]);

        $this->variant = $this->product->variants()->firstOrCreate([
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
            'product_id' => $this->product->id,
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

    // ─── GET /api/cart ───────────────────────────────────────────

    public function test_user_can_view_empty_cart(): void
    {
        $response = $this->withToken($this->token)->getJson('/api/cart');

        $response->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonCount(0, 'data');
    }

    public function test_user_can_view_cart_with_items(): void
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

        $response = $this->withToken($this->token)->getJson('/api/cart');

        $response->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['quantity' => 2]);
    }

    public function test_unauthenticated_user_cannot_view_cart(): void
    {
        $this->getJson('/api/cart')->assertStatus(401);
    }

    public function test_user_cannot_see_other_users_cart(): void
    {
        $otherUser = User::factory()->create();
        $otherCart = Cart::create(['user_id' => $otherUser->id]);

        CartItem::create([
            'cart_id'          => $otherCart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $response = $this->withToken($this->token)->getJson('/api/cart');

        $response->assertStatus(200)
            ->assertJsonCount(0, 'data');
    }

    // ─── POST /api/cart ──────────────────────────────────────────

    public function test_user_can_add_template_item_to_cart(): void
    {
        $response = $this->withToken($this->token)->postJson('/api/cart', [
            'variant_id'         => $this->variant->id,
            'design_type'        => 'template',
            'design_template_id' => $this->template->id,
            'quantity'           => 3,
        ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success'])
            ->assertJsonFragment(['quantity' => 3])
            ->assertJsonStructure([
                'data' => [
                    'id', 'cart_id', 'variant_id', 'design_type',
                    'design_template_id', 'design_file_id', 'quantity',
                ],
            ]);

        $this->assertDatabaseHas('cart_items', [
            'variant_id'        => $this->variant->id,
            'design_type'       => 'template',
            'design_template_id' => $this->template->id,
            'quantity'          => 3,
        ]);
    }

    public function test_user_can_add_custom_item_to_cart(): void
    {
        $response = $this->withToken($this->token)->postJson('/api/cart', [
            'variant_id'     => $this->variant->id,
            'design_type'    => 'custom',
            'design_file_id' => $this->designFile->id,
            'quantity'       => 1,
        ]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success'])
            ->assertJsonFragment(['quantity' => 1]);
    }

    public function test_adding_duplicate_item_increments_quantity(): void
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

        $this->withToken($this->token)->postJson('/api/cart', [
            'variant_id'         => $this->variant->id,
            'design_type'        => 'template',
            'design_template_id' => $this->template->id,
            'quantity'           => 3,
        ]);

        $this->assertDatabaseHas('cart_items', [
            'variant_id'        => $this->variant->id,
            'design_type'       => 'template',
            'design_template_id' => $this->template->id,
            'quantity'          => 5,
        ]);
    }

    public function test_add_cart_item_validates_required_fields(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/cart', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'variant_id', 'design_type', 'quantity',
            ]);
    }

    public function test_add_cart_item_validates_quantity_min(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/cart', [
                'variant_id'         => $this->variant->id,
                'design_type'        => 'template',
                'design_template_id' => $this->template->id,
                'quantity'           => 0,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['quantity']);
    }

    public function test_add_cart_item_requires_template_for_template_type(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/cart', [
                'variant_id'     => $this->variant->id,
                'design_type'    => 'template',
                'quantity'       => 1,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['design_template_id']);
    }

    public function test_add_cart_item_requires_file_for_custom_type(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/cart', [
                'variant_id'    => $this->variant->id,
                'design_type'   => 'custom',
                'quantity'      => 1,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['design_file_id']);
    }

    public function test_add_cart_item_invalid_variant_returns_422(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/cart', [
                'variant_id'         => 99999,
                'design_type'        => 'template',
                'design_template_id' => $this->template->id,
                'quantity'           => 1,
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['variant_id']);
    }

    public function test_user_can_add_item_from_product_card_using_product_id(): void
    {
        $response = $this->withToken($this->token)
            ->postJson('/api/cart', [
                'product_id' => $this->product->id,
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'status'  => 'success',
                'message' => 'Item berhasil ditambahkan ke keranjang.',
                'data'    => [
                    'variant_id'         => $this->variant->id,
                    'design_type'        => 'template',
                    'design_template_id' => $this->template->id,
                    'quantity'           => 1,
                ],
            ]);

        $this->assertDatabaseHas('cart_items', [
            'variant_id'         => $this->variant->id,
            'design_type'        => 'template',
            'design_template_id' => $this->template->id,
            'quantity'           => 1,
        ]);
    }

    // ─── GET /api/cart/{id} ──────────────────────────────────────

    public function test_user_can_view_own_cart_item(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);
        $item = CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->getJson('/api/cart/' . $item->id)
            ->assertStatus(200)
            ->assertJson(['status' => 'success', 'data' => ['id' => $item->id]]);
    }

    public function test_user_cannot_view_other_users_cart_item(): void
    {
        $otherUser = User::factory()->create();
        $otherCart = Cart::create(['user_id' => $otherUser->id]);
        $item = CartItem::create([
            'cart_id'          => $otherCart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->getJson('/api/cart/' . $item->id)
            ->assertStatus(404);
    }

    public function test_cart_item_not_found_returns_404(): void
    {
        $this->withToken($this->token)
            ->getJson('/api/cart/99999')
            ->assertStatus(404);
    }

    // ─── PUT /api/cart/{id} ──────────────────────────────────────

    public function test_user_can_update_cart_item_quantity(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);
        $item = CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->putJson('/api/cart/' . $item->id, ['quantity' => 5])
            ->assertStatus(200)
            ->assertJson(['status' => 'success', 'data' => ['quantity' => 5]]);

        $this->assertDatabaseHas('cart_items', ['id' => $item->id, 'quantity' => 5]);
    }

    public function test_user_cannot_update_other_users_cart_item(): void
    {
        $otherUser = User::factory()->create();
        $otherCart = Cart::create(['user_id' => $otherUser->id]);
        $item = CartItem::create([
            'cart_id'          => $otherCart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->putJson('/api/cart/' . $item->id, ['quantity' => 5])
            ->assertStatus(404);
    }

    public function test_update_cart_item_validates_quantity(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);
        $item = CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->putJson('/api/cart/' . $item->id, ['quantity' => 0])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['quantity']);
    }

    // ─── DELETE /api/cart/{id} ───────────────────────────────────

    public function test_user_can_delete_cart_item(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);
        $item = CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->deleteJson('/api/cart/' . $item->id)
            ->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseMissing('cart_items', ['id' => $item->id]);
    }

    public function test_user_cannot_delete_other_users_cart_item(): void
    {
        $otherUser = User::factory()->create();
        $otherCart = Cart::create(['user_id' => $otherUser->id]);
        $item = CartItem::create([
            'cart_id'          => $otherCart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]);

        $this->withToken($this->token)
            ->deleteJson('/api/cart/' . $item->id)
            ->assertStatus(404);
    }

    // ─── DELETE /api/cart (clear) ────────────────────────────────

    public function test_user_can_clear_cart(): void
    {
        $cart = Cart::create(['user_id' => $this->user->id]);

        collect(range(1, 3))->each(fn () => CartItem::create([
            'cart_id'          => $cart->id,
            'variant_id'       => $this->variant->id,
            'design_type'      => 'template',
            'design_template_id' => $this->template->id,
            'design_file_id'   => null,
            'quantity'         => 1,
            'created_at'       => now(),
        ]));

        $this->withToken($this->token)
            ->deleteJson('/api/cart')
            ->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseMissing('cart_items', ['cart_id' => $cart->id]);
    }

    public function test_clear_empty_cart_returns_success(): void
    {
        $this->withToken($this->token)
            ->deleteJson('/api/cart')
            ->assertStatus(200)
            ->assertJson(['status' => 'success']);
    }
}
