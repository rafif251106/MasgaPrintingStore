<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UpdateHolidaySettingRequest extends FormRequest
{
    /**
     * Tentukan apakah pengguna diotorisasi untuk membuat request ini.
     */
    public function authorize(): bool
    {
        return $this->user() && $this->user()->role === 'penjual';
    }

    /**
     * Dapatkan aturan validasi yang berlaku untuk request ini.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'is_holiday'      => ['required', 'boolean'],
            'holiday_message' => ['nullable', 'string', 'max:255'],
            'holiday_start'   => ['nullable', 'date'],
            'holiday_end'     => ['nullable', 'date', 'after_or_equal:holiday_start'],
        ];
    }

    /**
     * Pesan kustom dalam Bahasa Indonesia untuk kegagalan validasi.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'is_holiday.required'           => 'Status libur toko (is_holiday) wajib ditentukan.',
            'is_holiday.boolean'            => 'Status libur toko harus bernilai boolean (true/false).',
            'holiday_message.string'        => 'Pesan notifikasi libur harus berupa teks.',
            'holiday_message.max'           => 'Pesan notifikasi libur tidak boleh melebihi 255 karakter.',
            'holiday_start.date'            => 'Format tanggal mulai libur tidak valid.',
            'holiday_end.date'              => 'Format tanggal akhir libur tidak valid.',
            'holiday_end.after_or_equal'    => 'Tanggal akhir libur harus sama atau setelah tanggal mulai libur.',
        ];
    }
}
