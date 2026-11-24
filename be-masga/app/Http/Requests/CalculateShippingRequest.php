<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\StoreSetting;

class CalculateShippingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $settings = StoreSetting::query()->first();
        return [
            'origin_city' => ['required', 'string', 'max:80'],
            'origin_postal_code' => ['required', 'string', 'max:10',
                'regex:/^[0-9]{5}$/'],
            'destination_city' => ['required', 'string', 'max:80'],
            'destination_postal_code' => ['required', 'string', 'max:10',
                'regex:/^[0-9]{5}$/'],
            'weight_gram' => ['required', 'integer', 'min:1', 'max:50000'],
            'courier' => ['required', 'string', 'max:50', Rule::in($settings?->enabled_couriers ?: ['jne','pos','anteraja','sicepat','jnt'])],
            'service' => ['required', 'string', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'origin_city.required' => 'Kota asal wajib diisi.',
            'origin_postal_code.required' => 'Kode pos asal wajib diisi.',
            'origin_postal_code.regex' => 'Kode pos asal harus terdiri dari 5 digit angka.',
            'destination_city.required' => 'Kota tujuan wajib diisi.',
            'destination_postal_code.required' => 'Kode pos tujuan wajib diisi.',
            'destination_postal_code.regex' => 'Kode pos tujuan harus terdiri dari 5 digit angka.',
            'weight_gram.required' => 'Berat paket wajib diisi.',
            'weight_gram.integer' => 'Berat paket harus berupa angka bulat.',
            'weight_gram.min' => 'Berat paket minimal 1 gram.',
            'weight_gram.max' => 'Berat paket maksimal 50 kg.',
            'courier.required' => 'Kurir wajib dipilih.',
            'courier.in' => 'Kurir yang tersedia: JNE, POS, Anteraja, Sicepat, J&T.',
            'service.required' => 'Layanan pengiriman wajib diisi.',
        ];
    }
}
