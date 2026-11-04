<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Address>
 */
class AddressFactory extends Factory
{
    public function definition(): array
    {
        $cities = [
            ['province' => 'Jawa Barat',   'city' => 'Bandung',   'district' => 'Coblong',   'sub_district' => 'Dago',       'postal_code' => '40135'],
            ['province' => 'DKI Jakarta',   'city' => 'Jakarta',   'district' => 'Penjaringan','sub_district' => 'Pluit',      'postal_code' => '14450'],
            ['province' => 'Jawa Timur',   'city' => 'Surabaya',  'district' => 'Gubeng',    'sub_district' => 'Mojo',       'postal_code' => '60281'],
            ['province' => 'Jawa Tengah',  'city' => 'Semarang',  'district' => 'Banyumanik','sub_district' => 'Srondol',    'postal_code' => '50267'],
            ['province' => 'Bali',         'city' => 'Denpasar',  'district' => 'Denpasar Barat','sub_district' => 'Pemecutan','postal_code' => '80119'],
        ];

        $location = $this->faker->randomElement($cities);

        return [
            'user_id'        => User::factory(),
            'label'          => $this->faker->randomElement(['Rumah', 'Kantor', 'Kos', 'Gudang', 'Lainnya']),
            'recipient_name' => $this->faker->name(),
            'phone'          => '08' . $this->faker->numerify('#########'),
            'province'       => $location['province'],
            'city'           => $location['city'],
            'district'       => $location['district'],
            'sub_district'   => $location['sub_district'],
            'postal_code'    => $location['postal_code'],
            'full_address'   => 'Jl. ' . $this->faker->streetName() . ' No. ' . $this->faker->buildingNumber(),
            'latitude'       => $this->faker->latitude(-11, 5),
            'longitude'      => $this->faker->longitude(95, 141),
            'is_default'     => false,
        ];
    }
}
