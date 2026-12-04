<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;
use App\Models\StoreSetting;
use Illuminate\Foundation\Http\FormRequest;

class StoreCheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $settings = StoreSetting::query()->first();
        return [
            'address_id' => ['required', 'integer', Rule::exists('addresses', 'id')->where('user_id', $this->user()->id)],
            'item_ids' => ['sometimes', 'nullable', 'array'],
            'item_ids.*' => ['integer'],
            'courier' => ['required', 'string', 'max:50', Rule::in($settings?->enabled_couriers ?: ['jne','pos','anteraja','sicepat','jnt'])],
            'service' => ['required', 'string', 'max:50'],
            'note' => ['sometimes', 'nullable', 'string', 'max:500'],
            'payment_method' => ['required', 'string', Rule::in($settings?->enabled_payment_methods ?: ['qris','va'])],
            'payment_bank' => ['sometimes', 'nullable', 'string', 'max:20', Rule::in($settings?->enabled_payment_banks ?: ['bca','bni','mandiri','bri'])],
        ];
    }

    public function messages(): array
    {
        return [
            'address_id.required' => 'Alamat pengiriman dari profil wajib dipilih.',
            'address_id.exists' => 'Alamat pengiriman tidak valid atau bukan milik akun Anda.',
            'courier.required' => 'Kurir wajib dipilih.',
            'courier.in' => 'Kurir yang tersedia: JNE, POS, Anteraja, Sicepat, J&T.',
            'service.required' => 'Layanan pengiriman wajib diisi.',
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
            'payment_method.in' => 'Metode pembayaran harus qris atau va.',
            'payment_bank.in' => 'Bank yang tersedia: BCA, BNI, Mandiri, BRI.',
            'note.max' => 'Catatan maksimal 500 karakter.',
        ];
    }
}
