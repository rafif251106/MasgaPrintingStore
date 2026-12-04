<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductVariantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'size_label' => ['required', 'string', 'max:50'],
            'option1_name' => ['nullable', 'string', 'max:50'], 'option1_value' => ['nullable', 'string', 'max:80'],
            'option2_name' => ['nullable', 'string', 'max:50'], 'option2_value' => ['nullable', 'string', 'max:80'],
            'width_mm' => ['required', 'integer', 'min:1', 'max:100000'],
            'height_mm' => ['required', 'integer', 'min:1', 'max:100000'],
            'weight_gram' => ['required', 'integer', 'min:1', 'max:1000000'],
            'price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'cost_price' => ['required', 'numeric', 'min:0', 'max:9999999999.99'],
            'stock' => ['sometimes', 'integer', 'min:0', 'max:1000000'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'size_label.required' => 'Label ukuran varian wajib diisi.',
            'width_mm.required' => 'Lebar varian wajib diisi.',
            'height_mm.required' => 'Tinggi varian wajib diisi.',
            'weight_gram.required' => 'Berat varian wajib diisi.',
            'price.required' => 'Harga jual varian wajib diisi.',
            'cost_price.required' => 'Harga pokok varian wajib diisi.',
        ];
    }
}
