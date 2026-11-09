<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCartItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'variant_id'         => ['required', 'integer', 'exists:product_variants,id'],
            'design_type'        => ['required', 'string', 'in:template,custom'],
            'design_template_id' => ['required_if:design_type,template', 'nullable', 'integer', 'exists:design_templates,id'],
            'design_file_id'     => ['required_if:design_type,custom', 'nullable', 'integer', 'exists:design_files,id'],
            'quantity'           => ['required', 'integer', 'min:1', 'max:99'],
        ];
    }

    public function messages(): array
    {
        return [
            'variant_id.required'   => 'Varian produk wajib dipilih.',
            'variant_id.exists'     => 'Varian produk tidak ditemukan.',
            'design_type.required'  => 'Tipe desain wajib diisi (template atau custom).',
            'design_type.in'        => 'Tipe desain harus template atau custom.',
            'design_template_id.required_if' => 'Template desain wajib dipilih untuk tipe template.',
            'design_file_id.required_if'     => 'File desain wajib dipilih untuk tipe custom.',
            'quantity.required'     => 'Jumlah wajib diisi.',
            'quantity.integer'      => 'Jumlah harus berupa angka bulat.',
            'quantity.min'          => 'Jumlah minimal 1.',
            'quantity.max'          => 'Jumlah maksimal 99 per item.',
        ];
    }
}
