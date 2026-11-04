<?php

namespace Tests\Feature;

use App\Models\Address;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AddressTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private string $token;

    private array $validAddressData = [
        'label'          => 'Rumah',
        'recipient_name' => 'Budi Santoso',
        'phone'          => '081234567890',
        'province'       => 'Jawa Barat',
        'city'           => 'Bandung',
        'district'       => 'Coblong',
        'sub_district'   => 'Dago',
        'postal_code'    => '40135',
        'full_address'   => 'Jl. Dago No. 123, Kecamatan Coblong',
        'latitude'       => -6.8915,
        'longitude'      => 107.6107,
        'is_default'     => true,
    ];

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create([
            'email' => 'buyer@test.com',
            'role'  => 'pembeli',
        ]);

        $this->token = $this->user->createToken('test-token')->plainTextToken;
    }

    // ─── GET /api/addresses ───────────────────────────────────────────

    public function test_user_can_list_addresses(): void
    {
        Address::factory()->count(3)->create(['user_id' => $this->user->id]);

        $response = $this->withToken($this->token)->getJson('/api/addresses');

        $response->assertStatus(200)
            ->assertJson(['status' => 'success'])
            ->assertJsonCount(3, 'data');
    }

    public function test_user_cannot_see_other_users_addresses(): void
    {
        $otherUser = User::factory()->create();
        Address::factory()->count(2)->create(['user_id' => $otherUser->id]);

        $response = $this->withToken($this->token)->getJson('/api/addresses');

        $response->assertStatus(200)
            ->assertJsonCount(0, 'data');
    }

    public function test_unauthenticated_user_cannot_list_addresses(): void
    {
        $this->getJson('/api/addresses')->assertStatus(401);
    }

    // ─── POST /api/addresses ──────────────────────────────────────────

    public function test_user_can_create_address(): void
    {
        $response = $this->withToken($this->token)
            ->postJson('/api/addresses', $this->validAddressData);

        $response->assertStatus(201)
            ->assertJson(['status' => 'success'])
            ->assertJsonStructure([
                'data' => [
                    'id', 'user_id', 'label', 'recipient_name', 'phone',
                    'province', 'city', 'district', 'sub_district',
                    'postal_code', 'full_address', 'latitude', 'longitude', 'is_default',
                ],
            ]);

        $this->assertDatabaseHas('addresses', [
            'user_id' => $this->user->id,
            'label'   => 'Rumah',
        ]);
    }

    public function test_first_address_is_automatically_set_as_default(): void
    {
        $data = $this->validAddressData;
        $data['is_default'] = false;

        $this->withToken($this->token)
            ->postJson('/api/addresses', $data)
            ->assertStatus(201);

        $this->assertDatabaseHas('addresses', [
            'user_id'    => $this->user->id,
            'is_default' => true,
        ]);
    }

    public function test_setting_new_default_clears_old_default(): void
    {
        $first = Address::factory()->create([
            'user_id'    => $this->user->id,
            'is_default' => true,
        ]);

        $data = $this->validAddressData;
        $data['label'] = 'Kantor';
        $data['is_default'] = true;

        $this->withToken($this->token)->postJson('/api/addresses', $data);

        $this->assertDatabaseHas('addresses', ['id' => $first->id, 'is_default' => false]);
    }

    public function test_create_address_requires_mandatory_fields(): void
    {
        $this->withToken($this->token)
            ->postJson('/api/addresses', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'label', 'recipient_name', 'phone',
                'province', 'city', 'district',
                'postal_code', 'full_address',
            ]);
    }

    public function test_create_address_validates_postal_code_format(): void
    {
        $data = array_merge($this->validAddressData, ['postal_code' => 'ABC12']);

        $this->withToken($this->token)
            ->postJson('/api/addresses', $data)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['postal_code']);
    }

    public function test_create_address_validates_gps_coordinates(): void
    {
        $data = array_merge($this->validAddressData, ['latitude' => 200, 'longitude' => 400]);

        $this->withToken($this->token)
            ->postJson('/api/addresses', $data)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['latitude', 'longitude']);
    }

    // ─── GET /api/addresses/{id} ──────────────────────────────────────

    public function test_user_can_view_own_address(): void
    {
        $address = Address::factory()->create(['user_id' => $this->user->id]);

        $this->withToken($this->token)
            ->getJson('/api/addresses/' . $address->id)
            ->assertStatus(200)
            ->assertJson(['status' => 'success', 'data' => ['id' => $address->id]]);
    }

    public function test_user_cannot_view_other_users_address(): void
    {
        $otherUser = User::factory()->create();
        $address = Address::factory()->create(['user_id' => $otherUser->id]);

        $this->withToken($this->token)
            ->getJson('/api/addresses/' . $address->id)
            ->assertStatus(404);
    }

    // ─── PUT /api/addresses/{id} ──────────────────────────────────────

    public function test_user_can_update_address(): void
    {
        $address = Address::factory()->create(['user_id' => $this->user->id]);

        $response = $this->withToken($this->token)
            ->putJson('/api/addresses/' . $address->id, [
                'label' => 'Kantor Baru',
                'city'  => 'Jakarta',
            ]);

        $response->assertStatus(200)
            ->assertJson(['status' => 'success', 'data' => ['city' => 'Jakarta']]);
    }

    public function test_user_cannot_update_other_users_address(): void
    {
        $otherUser = User::factory()->create();
        $address = Address::factory()->create(['user_id' => $otherUser->id]);

        $this->withToken($this->token)
            ->putJson('/api/addresses/' . $address->id, ['city' => 'Surabaya'])
            ->assertStatus(404);
    }

    // ─── DELETE /api/addresses/{id} ───────────────────────────────────

    public function test_user_can_delete_address(): void
    {
        $address = Address::factory()->create(['user_id' => $this->user->id]);

        $this->withToken($this->token)
            ->deleteJson('/api/addresses/' . $address->id)
            ->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseMissing('addresses', ['id' => $address->id]);
    }

    public function test_delete_default_address_promotes_next_address(): void
    {
        $default = Address::factory()->create([
            'user_id'    => $this->user->id,
            'is_default' => true,
        ]);
        $second = Address::factory()->create([
            'user_id'    => $this->user->id,
            'is_default' => false,
        ]);

        $this->withToken($this->token)
            ->deleteJson('/api/addresses/' . $default->id)
            ->assertStatus(200);

        $this->assertDatabaseHas('addresses', ['id' => $second->id, 'is_default' => true]);
    }

    // ─── PATCH /api/addresses/{id}/set-default ────────────────────────

    public function test_user_can_set_address_as_default(): void
    {
        $address1 = Address::factory()->create(['user_id' => $this->user->id, 'is_default' => true]);
        $address2 = Address::factory()->create(['user_id' => $this->user->id, 'is_default' => false]);

        $this->withToken($this->token)
            ->patchJson('/api/addresses/' . $address2->id . '/set-default')
            ->assertStatus(200)
            ->assertJson(['status' => 'success']);

        $this->assertDatabaseHas('addresses', ['id' => $address1->id, 'is_default' => false]);
        $this->assertDatabaseHas('addresses', ['id' => $address2->id, 'is_default' => true]);
    }
}
