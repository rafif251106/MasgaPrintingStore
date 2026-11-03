<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;

class AuthLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_login_a_buyer()
    {
        $user = User::factory()->create([
            'email' => 'loginbuyer@example.com',
            'password_hash' => bcrypt('password123'),
            'role' => 'pembeli',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'loginbuyer@example.com',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure(['user', 'token']);
    }

    public function test_cannot_login_with_wrong_credentials()
    {
        $response = $this->postJson('/api/login', [
            'email' => 'nonexistent@example.com',
            'password' => 'wrongpassword',
        ]);

        $response->assertStatus(401)
            ->assertJson(['error' => 'Invalid credentials']);
    }
}