<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadPhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'photo' => [
                'required',
                'image',
                'mimes:jpeg,png,jpg,webp',
                'max:2048', // 2MB
                'dimensions:min_width=50,min_height=50,max_width=2000,max_height=2000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'photo.required'   => 'File foto wajib diunggah.',
            'photo.image'      => 'File harus berupa gambar.',
            'photo.mimes'      => 'Format foto harus jpeg, png, jpg, atau webp.',
            'photo.max'        => 'Ukuran foto maksimal 2MB.',
            'photo.dimensions' => 'Dimensi foto minimal 50x50 piksel dan maksimal 2000x2000 piksel.',
        ];
    }
}
