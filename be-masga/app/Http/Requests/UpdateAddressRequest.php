<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAddressRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'label'          => ['sometimes', 'required', 'string', 'max:50',
                                 'regex:/^[\pL\s\d\-]+$/u'],
            'recipient_name' => ['sometimes', 'required', 'string', 'max:100'],
            'phone'          => ['sometimes', 'required', 'string', 'max:20',
                                 'regex:/^(\+62|62|0)8[1-9][0-9]{6,11}$/'],
            'province'       => ['sometimes', 'required', 'string', 'max:80'],
            'city'           => ['sometimes', 'required', 'string', 'max:80'],
            'district'       => ['sometimes', 'required', 'string', 'max:80'],
            'sub_district'   => ['sometimes', 'nullable', 'string', 'max:80'],
            'postal_code'    => ['sometimes', 'required', 'string', 'max:10',
                                 'regex:/^[0-9]{5}$/'],
            'full_address'   => ['sometimes', 'required', 'string', 'max:500'],
            'latitude'       => ['sometimes', 'nullable', 'numeric', 'between:-90,90'],
            'longitude'      => ['sometimes', 'nullable', 'numeric', 'between:-180,180'],
            'is_default'     => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'label.regex'         => 'Label hanya boleh mengandung huruf, angka, spasi, dan tanda hubung.',
            'phone.regex'         => 'Format nomor telepon tidak valid. Gunakan format Indonesia (08xx, +62xx).',
            'postal_code.regex'   => 'Kode pos harus terdiri dari 5 digit angka.',
            'latitude.between'    => 'Koordinat latitude harus antara -90 dan 90.',
            'longitude.between'   => 'Koordinat longitude harus antara -180 dan 180.',
        ];
    }
}
