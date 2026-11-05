<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Services\GoogleIdTokenVerifier;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use LogicException;
use RuntimeException;
use Throwable;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => ['required', 'confirmed', Password::min(8)],
            'phone' => 'nullable|string|max:20',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password_hash' => Hash::make($validated['password']),
            'phone' => $validated['phone'] ?? null,
            'role' => 'pembeli',
        ]);

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('api-token')->plainTextToken,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! $user->password_hash || ! Hash::check($validated['password'], $user->password_hash)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('api-token')->plainTextToken,
        ]);
    }

    public function adminLogin(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|string|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (! $user || ! $user->password_hash || ! Hash::check($validated['password'], $user->password_hash)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        if ($user->role !== 'penjual') {
            return response()->json(['error' => 'Akun ini tidak memiliki akses admin'], 403);
        }

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('admin-token', ['admin'])->plainTextToken,
        ]);
    }

    public function googleLogin(Request $request, GoogleIdTokenVerifier $verifier)
    {
        $validated = $request->validate([
            'credential' => ['required', 'string', 'max:8192'],
        ]);

        if (! config('services.google.client_id')) {
            return response()->json([
                'error' => 'Login Google belum dikonfigurasi di backend.',
            ], 503);
        }

        try {
            $claims = $verifier->verify($validated['credential']);
        } catch (LogicException) {
            return response()->json([
                'error' => 'Login Google belum dikonfigurasi di backend.',
            ], 503);
        } catch (RuntimeException) {
            return response()->json([
                'error' => 'Layanan verifikasi Google sedang tidak dapat diakses. Coba lagi.',
            ], 503);
        } catch (Throwable) {
            $claims = false;
        }

        if (! is_array($claims)
            || ! is_string($claims['sub'] ?? null)
            || ! is_string($claims['email'] ?? null)
            || ! is_string($claims['name'] ?? null)
            || empty($claims['sub'])
            || empty($claims['email'])
            || empty($claims['name'])
            || mb_strlen((string) $claims['sub']) > 100
            || mb_strlen((string) $claims['email']) > 150
            || mb_strlen((string) $claims['name']) > 100
            || ! filter_var($claims['email'], FILTER_VALIDATE_EMAIL)
            || ! filter_var($claims['email_verified'] ?? false, FILTER_VALIDATE_BOOLEAN)
        ) {
            return response()->json(['error' => 'Token Google tidak valid atau email belum terverifikasi.'], 401);
        }

        try {
            $user = DB::transaction(function () use ($claims) {
                $user = User::where('google_id', $claims['sub'])->first();

                if (! $user) {
                    $user = User::where('email', $claims['email'])->first();

                    if ($user && $user->role !== 'pembeli') {
                        abort(response()->json(['error' => 'Akun penjual tidak dapat masuk melalui Google.'], 403));
                    }

                    if ($user && $user->google_id && $user->google_id !== $claims['sub']) {
                        abort(response()->json(['error' => 'Email ini sudah terhubung ke akun Google lain.'], 409));
                    }

                    if ($user) {
                        $user->update([
                            'google_id' => $claims['sub'],
                            'auth_provider' => 'google',
                            'email_verified_at' => $user->email_verified_at ?? now(),
                        ]);
                    } else {
                        $user = User::create([
                            'name' => $claims['name'],
                            'email' => $claims['email'],
                            'password_hash' => null,
                            'google_id' => $claims['sub'],
                            'auth_provider' => 'google',
                            'role' => 'pembeli',
                            'email_verified_at' => now(),
                        ]);
                    }
                }

                if ($user->role !== 'pembeli') {
                    abort(response()->json(['error' => 'Akun penjual tidak dapat masuk melalui Google.'], 403));
                }

                return $user;
            });
        } catch (QueryException) {
            return response()->json(['error' => 'Akun Google sudah terhubung ke pengguna lain.'], 409);
        }

        return response()->json([
            'user' => $user,
            'token' => $user->createToken('google-api-token')->plainTextToken,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Successfully logged out']);
    }
}
