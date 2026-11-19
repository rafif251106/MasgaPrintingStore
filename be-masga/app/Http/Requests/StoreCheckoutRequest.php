<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rule;
use Illuminate\Foundation\Http\FormRequest;

class StoreCheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'address_id' => ['required', 'integer', Rule::exists('addresses', 'id')->where('user_id', $this->user()->id)],
            'recipient_name' => ['required', 'string', 'max:100'],
            'recipient_phone' => ['required', 'string', 'max:20',
                'regex:/^(\+62|62|0)8[1-9][0-9]{6,11}$/'],
            'shipping_address' => ['required', 'string', 'max:500'],
            'city' => ['required', 'string', 'max:80'],
            'province' => ['required', 'string', 'max:80'],
            'postal_code' => ['required', 'string', 'max:10',
                'regex:/^[0-9]{5}$/'],
            'courier' => ['required', 'string', 'max:50',
                'in:jne,pos,anteraja,sicepat,jnt'],
            'service' => ['required', 'string', 'max:50'],
            'note' => ['sometimes', 'nullable', 'string', 'max:500'],
            'payment_method' => ['required', 'string', 'in:qris,va'],
            'payment_bank' => ['sometimes', 'nullable', 'string', 'max:20',
                'in:bca,bni,mandiri,bri'],
        ];
    }

    public function messages(): array
    {
        return [
            'recipient_name.required' => 'Nama penerima wajib diisi.',
            'address_id.required' => 'Alamat pengiriman dari profil wajib dipilih.',
            'address_id.exists' => 'Alamat pengiriman tidak valid atau bukan milik akun Anda.',
            'recipient_phone.required' => 'Nomor telepon penerima wajib diisi.',
            'recipient_phone.regex' => 'Format nomor telepon tidak valid. Gunakan format Indonesia (08xx, +62xx).',
            'shipping_address.required' => 'Alamat pengiriman wajib diisi.',
            'city.required' => 'Kota wajib diisi.',
            'province.required' => 'Provinsi wajib diisi.',
            'postal_code.required' => 'Kode pos wajib diisi.',
            'postal_code.regex' => 'Kode pos harus terdiri dari 5 digit angka.',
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
