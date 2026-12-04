<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'image_url' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'gallery_images' => ['sometimes', 'nullable', 'array', 'max:20'],
            'gallery_images.*' => ['required', 'string', 'max:2048'],
            'low_stock_threshold' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'is_active' => ['sometimes', 'boolean'],
            'allow_custom_design' => ['sometimes', 'boolean'],

            'variants' => ['sometimes', 'array', 'min:1'],
            'variants.*.id' => ['sometimes', 'integer', 'min:1'],
            'variants.*.size_label' => ['required_with:variants', 'string', 'max:50', 'distinct'],
            'variants.*.option1_name' => ['nullable', 'string', 'max:50'],
            'variants.*.option1_value' => ['nullable', 'string', 'max:80'],
            'variants.*.option2_name' => ['nullable', 'string', 'max:50'],
            'variants.*.option2_value' => ['nullable', 'string', 'max:80'],
            'variants.*.width_mm' => ['required_with:variants', 'integer', 'min:1', 'max:100000'],
            'variants.*.height_mm' => ['required_with:variants', 'integer', 'min:1', 'max:100000'],
            'variants.*.weight_gram' => ['required_with:variants', 'integer', 'min:1', 'max:1000000'],
            'variants.*.price' => ['required_with:variants', 'numeric', 'min:0', 'max:9999999999.99'],
            'variants.*.cost_price' => ['required_with:variants', 'numeric', 'min:0', 'max:9999999999.99'],
            'variants.*.stock' => ['sometimes', 'integer', 'min:0', 'max:1000000'],
            'variants.*.is_active' => ['sometimes', 'boolean'],

            'design_templates' => ['sometimes', 'array'],
            'design_templates.*.id' => ['sometimes', 'integer', 'min:1'],
            'design_templates.*.name' => ['required_with:design_templates', 'string', 'max:100', 'distinct'],
            'design_templates.*.image_url' => ['nullable', 'string', 'max:2048'],
            'design_templates.*.is_active' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.exists' => 'Kategori produk tidak ditemukan.',
            'name.max' => 'Nama produk maksimal 150 karakter.',
            'low_stock_threshold.min' => 'Ambang batas stok tidak boleh negatif.',
            'variants.min' => 'Produk wajib memiliki minimal satu varian.',
            'variants.*.size_label.required_with' => 'Label ukuran varian wajib diisi.',
            'variants.*.size_label.distinct' => 'Label ukuran varian tidak boleh duplikat.',
            'variants.*.width_mm.required_with' => 'Lebar varian wajib diisi.',
            'variants.*.height_mm.required_with' => 'Tinggi varian wajib diisi.',
            'variants.*.weight_gram.required_with' => 'Berat varian wajib diisi.',
            'variants.*.price.required_with' => 'Harga jual varian wajib diisi.',
            'variants.*.cost_price.required_with' => 'Harga pokok varian wajib diisi.',
            'design_templates.*.name.required_with' => 'Nama template desain wajib diisi.',
            'design_templates.*.name.distinct' => 'Nama template desain tidak boleh duplikat.',
            'design_templates.*.image_url.required_with' => 'URL gambar template desain wajib diisi.',
        ];
    }
}
