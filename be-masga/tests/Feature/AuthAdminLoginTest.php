<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthAdminLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_login_as_admin()
    {
        $admin = User::factory()->create([
            'email' => 'admin@example.com',
            'password_hash' => bcrypt('password123'),
            'role' => 'penjual',
        ]);

        $response = $this->postJson('/api/admin/login', [
            'email' => 'admin@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['user', 'token'])
            ->assertJsonPath('user.role', 'penjual');

        $this->assertDatabaseHas('personal_access_tokens', [
            'tokenable_id' => $admin->id,
            'tokenable_type' => User::class,
            'name' => 'admin-token',
        ]);
    }

    public function test_cannot_login_as_admin_with_buyer_account()
    {
        User::factory()->create([
            'email' => 'buyer@example.com',
            'password_hash' => bcrypt('password123'),
            'role' => 'pembeli',
        ]);

        $response = $this->postJson('/api/admin/login', [
            'email' => 'buyer@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(403)
            ->assertJson(['error' => 'Akun ini tidak memiliki akses admin']);
    }

    public function test_cannot_login_as_admin_with_wrong_credentials()
    {
        $response = $this->postJson('/api/admin/login', [
            'email' => 'nonexistent@example.com',
            'password' => 'wrongpassword',
        ]);

        $response->assertStatus(401)
            ->assertJson(['error' => 'Invalid credentials']);
    }

    public function test_admin_without_password_cannot_login()
    {
        User::factory()->create([
            'email' => 'google-admin@example.com',
            'password_hash' => null,
            'auth_provider' => 'google',
            'role' => 'penjual',
        ]);

        $this->postJson('/api/admin/login', [
            'email' => 'google-admin@example.com',
            'password' => 'password123',
        ])->assertStatus(401)
            ->assertJson(['error' => 'Invalid credentials']);
    }

    public function test_admin_login_allows_frontend_origin()
    {
        User::factory()->create([
            'email' => 'admin@example.com',
            'password_hash' => bcrypt('password123'),
            'role' => 'penjual',
        ]);

        $response = $this
            ->withHeaders(['Origin' => 'http://localhost:3000'])
            ->postJson('/api/admin/login', [
                'email' => 'admin@example.com',
                'password' => 'password123',
            ]);

        $response->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    }

    public function test_admin_login_preflight_allows_frontend_origin()
    {
        $response = $this
            ->withHeaders([
                'Origin' => 'http://localhost:3000',
                'Access-Control-Request-Method' => 'POST',
                'Access-Control-Request-Headers' => 'content-type,authorization',
            ])
            ->optionsJson('/api/admin/login');

        $response->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    }
}
