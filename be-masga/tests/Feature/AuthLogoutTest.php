<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;

class AuthLogoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_logout_a_buyer()
    {
        $user = User::factory()->create([
            'email' => 'logoutbuyer@example.com',
            'password_hash' => bcrypt('password123'),
            'role' => 'pembeli',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'logoutbuyer@example.com',
            'password' => 'password123',
        ]);

        $token = $response->json('token');

        $response = $this->postJson('/api/logout', [], [
            'Authorization' => 'Bearer ' . $token,
        ]);

        $response->assertStatus(200)
            ->assertJson(['message' => 'Successfully logged out']);
    }
}