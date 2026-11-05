<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadDesignFileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'mimes:jpg,jpeg,png,pdf',
                'max:10240',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'File desain wajib diunggah.',
            'file.file' => 'File desain tidak valid.',
            'file.mimes' => 'Format file desain harus JPG, JPEG, PNG, atau PDF.',
            'file.max' => 'Ukuran file desain maksimal 10MB.',
        ];
    }
}
