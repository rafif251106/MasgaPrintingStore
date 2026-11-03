<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

return new class extends Migration
{
    public function up(): void
    {
        $email = config('admin.email');

        if (! $email) {
            return;
        }

        DB::table('users')->updateOrInsert(
            ['email' => $email],
            [
                'name' => config('admin.name'),
                'password_hash' => Hash::make(config('admin.password')),
                'google_id' => null,
                'auth_provider' => 'manual',
                'phone' => null,
                'role' => 'penjual',
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }

    public function down(): void
    {
        $email = config('admin.email');

        if ($email) {
            DB::table('users')->where('email', $email)->delete();
        }
    }
};
