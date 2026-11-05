<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DesignFile;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DesignFileTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');

        config()->set('services.cloudinary.cloud_name', null);
        config()->set('services.cloudinary.api_key', null);
        config()->set('services.cloudinary.api_secret', null);
    }

    public function test_guest_cannot_upload_design_file(): void
    {
        $this->post('/api/design-files', [
            'file' => UploadedFile::fake()->image('desain.png'),
        ], ['Accept' => 'application/json'])->assertStatus(401);
    }

    public function test_authenticated_user_can_upload_png_design_file_to_local_storage(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->post('/api/design-files', [
            'file' => UploadedFile::fake()->image('desain custom.png', 800, 800)->size(512),
        ], ['Accept' => 'application/json']);

        $response->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.original_name', 'desain custom.png')
            ->assertJsonPath('data.file_type', 'png')
            ->assertJsonPath('data.file_size_kb', 512)
            ->assertJsonStructure([
                'data' => ['id', 'original_name', 'file_url', 'file_type', 'file_size_kb', 'uploaded_at'],
            ]);

        $designFile = DesignFile::query()->firstOrFail();

        $this->assertSame($user->id, $designFile->user_id);
        $this->assertSame('png', $designFile->file_type);
        $this->assertSame(512, $designFile->file_size_kb);
        $this->assertNotNull($designFile->uploaded_at);
        $this->assertTrue(Storage::disk('public')->exists($this->relativeStoragePath($designFile->file_path)));
    }

    public function test_authenticated_user_can_upload_pdf_design_file(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->post('/api/design-files', [
            'file' => UploadedFile::fake()->create('desain.pdf', 1024, 'application/pdf'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.file_type', 'pdf')
            ->assertJsonPath('data.file_size_kb', 1024);

        $this->assertDatabaseHas('design_files', [
            'original_name' => 'desain.pdf',
            'file_type' => 'pdf',
        ]);
    }

    public function test_upload_rejects_unsupported_file_format(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->post('/api/design-files', [
            'file' => UploadedFile::fake()->create('desain.zip', 100, 'application/zip'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');
    }

    public function test_upload_rejects_file_larger_than_ten_megabytes(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->post('/api/design-files', [
            'file' => UploadedFile::fake()->create('desain.pdf', 10241, 'application/pdf'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');
    }

    public function test_user_can_view_own_design_file_but_not_another_users_file(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $designFile = $this->designFile($owner);

        Sanctum::actingAs($owner);

        $this->getJson('/api/design-files/'.$designFile->id)
            ->assertOk()
            ->assertJsonPath('data.id', $designFile->id)
            ->assertJsonPath('data.original_name', 'desain.png');

        Sanctum::actingAs($other);

        $this->getJson('/api/design-files/'.$designFile->id)
            ->assertStatus(404)
            ->assertJsonPath('message', 'File desain tidak ditemukan.');
    }

    public function test_user_can_delete_own_unused_design_file(): void
    {
        $user = User::factory()->create();
        $relativePath = 'design-files/desain.png';
        Storage::disk('public')->put($relativePath, 'dummy');

        $designFile = $this->designFile($user, [
            'file_path' => Storage::disk('public')->url($relativePath),
        ]);

        Sanctum::actingAs($user);

        $this->deleteJson('/api/design-files/'.$designFile->id)
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseMissing('design_files', ['id' => $designFile->id]);
        $this->assertFalse(Storage::disk('public')->exists($relativePath));
    }

    public function test_user_cannot_delete_another_users_design_file(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $designFile = $this->designFile($owner);

        Sanctum::actingAs($other);

        $this->deleteJson('/api/design-files/'.$designFile->id)
            ->assertStatus(404);

        $this->assertDatabaseHas('design_files', ['id' => $designFile->id]);
    }

    public function test_design_file_used_by_cart_cannot_be_deleted(): void
    {
        $user = User::factory()->create();
        $designFile = $this->designFile($user);

        $category = Category::create(['name' => 'Stiker', 'slug' => 'stiker']);
        $product = Product::create([
            'category_id' => $category->id,
            'name' => 'Stiker Custom',
            'description' => 'Stiker custom.',
            'image_url' => 'https://example.com/products/stiker.jpg',
            'low_stock_threshold' => 5,
            'is_active' => true,
        ]);
        $variant = ProductVariant::create([
            'product_id' => $product->id,
            'size_label' => '10x10 cm',
            'width_mm' => 100,
            'height_mm' => 100,
            'weight_gram' => 50,
            'price' => 25000,
            'cost_price' => 15000,
            'stock' => 10,
            'is_active' => true,
        ]);
        $cartId = DB::table('carts')->insertGetId([
            'user_id' => $user->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('cart_items')->insert([
            'cart_id' => $cartId,
            'variant_id' => $variant->id,
            'design_type' => 'custom',
            'design_file_id' => $designFile->id,
            'quantity' => 1,
            'created_at' => now(),
        ]);

        Sanctum::actingAs($user);

        $this->deleteJson('/api/design-files/'.$designFile->id)
            ->assertStatus(409)
            ->assertJsonPath('status', 'error');

        $this->assertDatabaseHas('design_files', ['id' => $designFile->id]);
    }

    private function designFile(User $user, array $overrides = []): DesignFile
    {
        return DesignFile::create(array_merge([
            'user_id' => $user->id,
            'original_name' => 'desain.png',
            'file_path' => 'https://example.com/design-files/desain.png',
            'file_type' => 'png',
            'file_size_kb' => 256,
            'uploaded_at' => now(),
        ], $overrides));
    }

    private function relativeStoragePath(string $url): string
    {
        $path = parse_url($url, PHP_URL_PATH);

        return substr($path, strpos($path, '/storage/') + strlen('/storage/'));
    }
}
