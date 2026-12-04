<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Mail\PasswordResetCodeMail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rules\Password;

class PasswordResetController extends Controller
{
    public function sendCode(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:150'],
        ]);
        $email = mb_strtolower(trim($validated['email']));
        $requestKey = 'password-reset-send:'.hash('sha256', $email);

        if (RateLimiter::tooManyAttempts($requestKey, 3)) {
            return response()->json([
                'message' => 'Maksimal 3 permintaan kode reset dalam satu jam. Silakan coba lagi nanti.',
            ], 429);
        }

        RateLimiter::hit($requestKey, 3600);

        $user = User::query()
            ->whereRaw('LOWER(email) = ?', [$email])
            ->where('role', 'pembeli')
            ->first();

        if ($user) {
            $code = (string) random_int(100000, 999999);

            DB::table('password_reset_tokens')->updateOrInsert(
                ['email' => $email],
                ['token' => Hash::make($code), 'created_at' => now()],
            );

            Mail::to($user->email)->send(new PasswordResetCodeMail($user->name, $code));
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Jika email terdaftar, kode konfirmasi akan dikirim. Periksa kotak masuk Anda.',
        ]);
    }

    public function reset(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:150'],
            'code' => ['required', 'digits:6'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ]);

        $email = mb_strtolower(trim($validated['email']));
        $attemptKey = 'password-reset-code:'.hash('sha256', $email.'|'.$request->ip());

        if (RateLimiter::tooManyAttempts($attemptKey, 5)) {
            return response()->json([
                'message' => 'Terlalu banyak percobaan. Minta kode baru lalu coba lagi.',
            ], 429);
        }

        $reset = DB::table('password_reset_tokens')->where('email', $email)->first();
        $createdAt = $reset?->created_at ? Carbon::parse($reset->created_at) : null;

        if (! $reset || ! $createdAt || $createdAt->addMinutes(10)->isPast() || ! Hash::check($validated['code'], $reset->token)) {
            RateLimiter::hit($attemptKey, 600);

            return response()->json([
                'message' => 'Kode konfirmasi tidak valid atau sudah kedaluwarsa.',
            ], 422);
        }

        $user = User::query()
            ->whereRaw('LOWER(email) = ?', [$email])
            ->where('role', 'pembeli')
            ->first();

        if (! $user) {
            RateLimiter::hit($attemptKey, 600);

            return response()->json([
                'message' => 'Kode konfirmasi tidak valid atau sudah kedaluwarsa.',
            ], 422);
        }

        DB::transaction(function () use ($user, $email, $validated): void {
            $user->password_hash = Hash::make($validated['password']);
            $user->save();
            $user->tokens()->delete();
            DB::table('password_reset_tokens')->where('email', $email)->delete();
        });

        RateLimiter::clear($attemptKey);

        return response()->json([
            'status' => 'success',
            'message' => 'Password berhasil diperbarui. Silakan masuk dengan password baru.',
        ]);
    }
}
