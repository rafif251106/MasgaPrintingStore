<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_categories_with_product_counts(): void
    {
        Sanctum::actingAs($this->admin());

        $sticker = Category::create(['name' => 'Stiker', 'slug' => 'stiker']);
        Category::create(['name' => 'Banner', 'slug' => 'banner']);

        Product::create([
            'category_id' => $sticker->id,
            'name' => 'Stiker Vinyl',
            'low_stock_threshold' => 5,
            'is_active' => true,
        ]);

        $this->getJson('/api/admin/categories')
            ->assertOk()
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(2, 'data')
            ->assertJsonFragment([
                'name' => 'Stiker',
                'slug' => 'stiker',
                'products_count' => 1,
            ]);
    }

    public function test_admin_can_create_category_with_automatic_slug(): void
    {
        Sanctum::actingAs($this->admin());

        Category::create(['name' => 'Banner', 'slug' => 'stiker']);

        $this->postJson('/api/admin/categories', ['name' => 'Stiker'])
            ->assertCreated()
            ->assertJsonPath('data.slug', 'stiker-2');

        $this->assertDatabaseHas('categories', ['name' => 'Stiker', 'slug' => 'stiker-2']);
    }

    public function test_admin_can_update_category_and_regenerate_slug(): void
    {
        Sanctum::actingAs($this->admin());

        $category = Category::create(['name' => 'Stiker', 'slug' => 'stiker']);

        $this->patchJson('/api/admin/categories/'.$category->id, ['name' => 'Cetak Stiker'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Cetak Stiker')
            ->assertJsonPath('data.slug', 'cetak-stiker');

        $this->assertDatabaseHas('categories', [
            'id' => $category->id,
            'name' => 'Cetak Stiker',
            'slug' => 'cetak-stiker',
        ]);
    }

    public function test_admin_cannot_delete_category_that_still_has_products(): void
    {
        Sanctum::actingAs($this->admin());

        $category = Category::create(['name' => 'Stiker', 'slug' => 'stiker']);

        Product::create([
            'category_id' => $category->id,
            'name' => 'Stiker Vinyl',
            'low_stock_threshold' => 5,
            'is_active' => true,
        ]);

        $this->deleteJson('/api/admin/categories/'.$category->id)
            ->assertStatus(409)
            ->assertJsonPath('status', 'error');

        $this->assertDatabaseHas('categories', ['id' => $category->id]);
    }

    public function test_admin_can_delete_empty_category(): void
    {
        Sanctum::actingAs($this->admin());

        $category = Category::create(['name' => 'Stiker', 'slug' => 'stiker']);

        $this->deleteJson('/api/admin/categories/'.$category->id)
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_category_name_must_be_unique(): void
    {
        Sanctum::actingAs($this->admin());

        Category::create(['name' => 'Stiker', 'slug' => 'stiker']);

        $this->postJson('/api/admin/categories', ['name' => 'Stiker'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);
    }

    private function admin(): User
    {
        return User::factory()->create(['role' => 'penjual']);
    }
}
