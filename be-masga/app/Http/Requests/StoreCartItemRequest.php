<?php

namespace App\Http\Requests;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Foundation\Http\FormRequest;

class StoreCartItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // Penanganan khusus quick add to cart dari kartu produk (card) via product_id
        if ($this->filled('product_id')) {
            $product = Product::with([
                'variants' => fn ($q) => $q->where('is_active', true)->orderBy('price'),
                'designTemplates' => fn ($q) => $q->where('is_active', true)->orderBy('id'),
            ])->find($this->input('product_id'));

            if ($product) {
                if (! $this->filled('variant_id')) {
                    $firstVariant = $product->variants->first();
                    if ($firstVariant) {
                        $this->merge(['variant_id' => $firstVariant->id]);
                    }
                }

                if (! $this->filled('design_type')) {
                    $this->merge(['design_type' => 'template']);
                }

                if (! $this->filled('quantity')) {
                    $this->merge(['quantity' => 1]);
                }

                if (! $this->filled('design_template_id') && $this->input('design_type', 'template') === 'template') {
                    $firstTemplate = $product->designTemplates->first();
                    if ($firstTemplate) {
                        $this->merge(['design_template_id' => $firstTemplate->id]);
                    }
                }
            }
        }
    }

    public function rules(): array
    {
        return [
            'product_id'         => ['nullable', 'integer', 'exists:products,id'],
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
