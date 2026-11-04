<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('name')) {
            $sanitizedName = preg_replace('/<script\b[^>]*>.*?<\/script>/is', '', (string) $this->input('name'));
            $sanitizedName = strip_tags($sanitizedName);

            $this->merge([
                'name' => trim($sanitizedName),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'name'  => ['sometimes', 'required', 'string', 'max:100',
                        'regex:/^[\pL\s\'\-]+$/u'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:20',
                        'regex:/^(\+62|62|0)8[1-9][0-9]{6,11}$/'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.regex'  => 'Nama hanya boleh mengandung huruf, spasi, apostrof, dan tanda hubung.',
            'phone.regex' => 'Format nomor telepon tidak valid. Gunakan format Indonesia (08xx, +62xx).',
        ];
    }
}
