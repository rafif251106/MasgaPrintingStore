<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\User;

class AuthRegisterTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_register_a_buyer()
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test Pembeli',
            'email' => 'testbuyer@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'phone' => '081234567890',
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['user', 'token']);

        $this->assertDatabaseHas('users', [
            'email' => 'testbuyer@example.com',
            'role' => 'pembeli',
        ]);

        $user = User::where('email', 'testbuyer@example.com')->first();
        $this->assertNotNull($user);
    }
}