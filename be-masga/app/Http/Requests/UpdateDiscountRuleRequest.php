<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateDiscountRuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'            => ['sometimes', 'required', 'string', 'max:100'],
            'condition_type'  => ['sometimes', 'required', 'in:min_order_amount,min_quantity'],
            'condition_value' => ['sometimes', 'required', 'numeric', 'min:0.01'],
            'discount_type'   => ['sometimes', 'required', 'in:percentage,fixed'],
            'discount_value'  => [
                'sometimes',
                'required',
                'numeric',
                'min:0.01',
                function ($attribute, $value, $fail) {
                    $discountType = $this->input('discount_type') ?? $this->route('rule')?->discount_type;
                    if ($discountType === 'percentage' && $value > 100) {
                        $fail('Nilai diskon persentase tidak boleh lebih dari 100%.');
                    }
                },
            ],
            'is_active'       => ['sometimes', 'boolean'],
            'starts_at'       => ['nullable', 'date'],
            'ends_at'         => ['nullable', 'date', 'after_or_equal:starts_at'],
            'max_uses'        => ['nullable', 'integer', 'min:1'],
            'priority'        => ['sometimes', 'integer', 'min:1', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'            => 'Nama aturan diskon wajib diisi.',
            'name.max'                 => 'Nama aturan diskon maksimal 100 karakter.',
            'condition_type.required'  => 'Tipe kondisi wajib dipilih.',
            'condition_type.in'        => 'Tipe kondisi harus min_order_amount atau min_quantity.',
            'condition_value.required' => 'Nilai syarat kondisi wajib diisi.',
            'condition_value.numeric'  => 'Nilai syarat kondisi harus berupa angka.',
            'condition_value.min'      => 'Nilai syarat kondisi minimal 0.01.',
            'discount_type.required'   => 'Tipe diskon wajib dipilih.',
            'discount_type.in'         => 'Tipe diskon harus percentage atau fixed.',
            'discount_value.required'  => 'Nilai potongan diskon wajib diisi.',
            'discount_value.numeric'   => 'Nilai potongan diskon harus berupa angka.',
            'discount_value.min'       => 'Nilai potongan diskon minimal 0.01.',
            'ends_at.after_or_equal'   => 'Tanggal berakhir harus setelah atau sama dengan tanggal mulai.',
            'max_uses.min'             => 'Batas penggunaan minimal 1.',
            'priority.min'             => 'Prioritas minimal 1.',
            'priority.max'             => 'Prioritas maksimal 100.',
        ];
    }
}
