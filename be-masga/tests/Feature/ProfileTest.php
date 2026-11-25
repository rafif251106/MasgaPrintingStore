<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'name'  => 'Pembeli Test',
            'email' => 'buyer@test.com',
            'phone' => '081234567890',
            'role'  => 'pembeli',
        ]);

        $this->token = $this->user->createToken('test-token')->plainTextToken;
    }

    // ─── GET /api/profile ────────────────────────────────────────────

    public function test_authenticated_user_can_view_profile(): void
    {
        $response = $this->withToken($this->token)
            ->getJson('/api/profile');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'status', 'message',
                'data' => [
                    'id', 'name', 'email', 'phone', 'role',
                    'auth_provider', 'profile_photo_url',
                    'email_verified', 'addresses_count',
                    'created_at', 'updated_at',
                ],
            ])
            ->assertJson(['status' => 'success']);
    }

    public function test_unauthenticated_user_cannot_view_profile(): void
    {
        $this->getJson('/api/profile')->assertStatus(401);
    }

    // ─── PUT /api/profile ────────────────────────────────────────────

    public function test_user_can_update_name_and_phone(): void
    {
        $response = $this->withToken($this->token)
            ->putJson('/api/profile', [
                'name'  => 'Nama Baru',
                'phone' => '082199990001',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'status' => 'success',
                'data'   => ['name' => 'Nama Baru', 'phone' => '082199990001'],
            ]);

        $this->assertDatabaseHas('users', [
            'id'    => $this->user->id,
            'name'  => 'Nama Baru',
            'phone' => '082199990001',
        ]);
    }

    public function test_update_profile_rejects_invalid_phone(): void
    {
        $this->withToken($this->token)
            ->putJson('/api/profile', ['phone' => '1234'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['phone']);
    }

    public function test_update_profile_strips_html_tags(): void
    {
        $response = $this->withToken($this->token)
            ->putJson('/api/profile', [
                'name' => '<script>alert("xss")</script>Nama Aman',
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('users', [
            'id'   => $this->user->id,
            'name' => 'Nama Aman',
        ]);
    }

    // ─── POST /api/profile/photo ─────────────────────────────────────

    public function test_user_can_upload_profile_photo(): void
    {
        Storage::fake('public');
        config([
            'services.cloudinary.cloud_name' => 'test-cloud',
            'services.cloudinary.api_key' => 'test-key',
            'services.cloudinary.api_secret' => 'test-secret',
        ]);
        Http::fake([
            'api.cloudinary.com/*' => Http::response([
                'secure_url' => 'https://res.cloudinary.com/test-cloud/image/upload/v1/profile-photos/photo.jpg',
            ], 200),
        ]);

        $photo = UploadedFile::fake()->image('photo.jpg', 200, 200);

        $response = $this->withToken($this->token)
            ->postJson('/api/profile/photo', ['photo' => $photo]);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success'])
            ->assertJsonPath('data.profile_photo_url', 'https://res.cloudinary.com/test-cloud/image/upload/v1/profile-photos/photo.jpg');

        $this->assertDatabaseHas('users', [
            'id' => $this->user->id,
            'profile_photo_path' => 'https://res.cloudinary.com/test-cloud/image/upload/v1/profile-photos/photo.jpg',
        ]);
    }

    public function test_upload_photo_rejects_non_image(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->create('document.pdf', 100, 'application/pdf');

        $this->withToken($this->token)
            ->postJson('/api/profile/photo', ['photo' => $file])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['photo']);
    }

    // ─── DELETE /api/profile/photo ───────────────────────────────────

    public function test_delete_photo_when_no_photo_exists(): void
    {
        $this->withToken($this->token)
            ->deleteJson('/api/profile/photo')
            ->assertStatus(404);
    }

    // ─── POST /api/profile/send-verification ─────────────────────────

    public function test_user_can_request_email_verification(): void
    {
        $response = $this->withToken($this->token)
            ->postJson('/api/profile/send-verification');

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseMissing('users', [
            'id'                        => $this->user->id,
            'email_verification_token'  => null,
        ]);
    }

    public function test_already_verified_user_gets_conflict(): void
    {
        $this->user->update(['email_verified_at' => now()]);

        $this->withToken($this->token)
            ->postJson('/api/profile/send-verification')
            ->assertStatus(409);
    }

    // ─── POST /api/profile/verify-email ──────────────────────────────

    public function test_user_can_verify_email_with_correct_token(): void
    {
        $token = '123456';
        $this->user->update([
            'email_verification_token' => Hash::make($token),
            'email_verification_expires_at' => now()->addMinutes(10),
        ]);

        $response = $this->withToken($this->token)
            ->postJson('/api/profile/verify-email', ['token' => $token]);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseHas('users', [
            'id'                        => $this->user->id,
            'email_verification_token'  => null,
        ]);
        $this->assertNotNull($this->user->fresh()->email_verified_at);
    }

    public function test_verify_email_with_wrong_token_returns_422(): void
    {
        $token = '123456';
        $this->user->update([
            'email_verification_token' => Hash::make($token),
            'email_verification_expires_at' => now()->addMinutes(10),
        ]);

        $this->withToken($this->token)
            ->postJson('/api/profile/verify-email', ['token' => '654321'])
            ->assertStatus(422);
    }
}
