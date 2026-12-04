<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Http\Requests\UploadPhotoRequest;
use App\Http\Requests\VerifyEmailRequest;
use App\Mail\EmailVerificationCodeMail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class ProfileController extends Controller
{
    /**
     * GET /api/profile
     * Menampilkan data profil pengguna yang sedang login.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user()->loadCount('addresses');

        return response()->json([
            'status'  => 'success',
            'message' => 'Data profil berhasil diambil.',
            'data'    => [
                'id'                => $user->id,
                'name'              => $user->name,
                'email'             => $user->email,
                'phone'             => $user->phone,
                'role'              => $user->role,
                'auth_provider'     => $user->auth_provider,
                'profile_photo_url' => $user->profile_photo_path,
                'email_verified'    => $user->isEmailVerified(),
                'addresses_count'   => $user->addresses_count,
                'created_at'        => $user->created_at,
                'updated_at'        => $user->updated_at,
            ],
        ]);
    }

    /**
     * PUT /api/profile
     * Memperbarui data diri pengguna (nama, nomor telepon).
     */
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();

        // Sanitasi input — strip tags untuk mencegah XSS
        if (isset($validated['name'])) {
            $validated['name'] = strip_tags($validated['name']);
        }

        $user->update($validated);

        return response()->json([
            'status'  => 'success',
            'message' => 'Profil berhasil diperbarui.',
            'data'    => [
                'id'            => $user->id,
                'name'          => $user->name,
                'email'         => $user->email,
                'phone'         => $user->phone,
                'updated_at'    => $user->updated_at,
            ],
        ]);
    }

    /**
     * POST /api/profile/photo
     * Mengunggah atau mengganti foto profil.
     */
    public function uploadPhoto(UploadPhotoRequest $request): JsonResponse
    {
        $user = $request->user();

        $photo = $request->file('photo');
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');

        if (! $cloudName || ! $apiKey || ! $apiSecret) {
            return response()->json([
                'status' => 'error',
                'message' => 'Konfigurasi Cloudinary belum lengkap.',
            ], 503);
        }

        $timestamp = time();
        $publicId = $user->id . '_' . Str::uuid();
        $signature = sha1("folder=profile-photos&public_id={$publicId}&timestamp={$timestamp}" . $apiSecret);

        $upload = Http::withOptions([
                'verify' => config('services.cloudinary.ca_bundle') ?: true,
            ])
            ->asMultipart()
            ->attach('file', file_get_contents($photo->getRealPath()), $photo->getClientOriginalName())
            ->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/upload", [
                ['name' => 'api_key', 'contents' => $apiKey],
                ['name' => 'folder', 'contents' => 'profile-photos'],
                ['name' => 'public_id', 'contents' => $publicId],
                ['name' => 'timestamp', 'contents' => (string) $timestamp],
                ['name' => 'signature', 'contents' => $signature],
            ]);

        if (! $upload->successful() || ! $upload->json('secure_url')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Foto gagal diunggah ke Cloudinary.',
            ], 502);
        }

        $photoUrl = $upload->json('secure_url');
        $oldPhotoUrl = $user->profile_photo_path;

        $user->update(['profile_photo_path' => $photoUrl]);

        if ($oldPhotoUrl) {
            $this->deleteCloudinaryPhoto($oldPhotoUrl);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Foto profil berhasil diunggah.',
            'data'    => [
                'profile_photo_url' => $photoUrl,
            ],
        ], 201);
    }

    /**
     * DELETE /api/profile/photo
     * Menghapus foto profil.
     */
    public function deletePhoto(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->profile_photo_path) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Tidak ada foto profil yang tersimpan.',
            ], 404);
        }

        $this->deleteCloudinaryPhoto($user->profile_photo_path);

        $user->update(['profile_photo_path' => null]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Foto profil berhasil dihapus.',
        ]);
    }

    private function deleteCloudinaryPhoto(string $photoUrl): void
    {
        $cloudName = config('services.cloudinary.cloud_name');
        $apiKey = config('services.cloudinary.api_key');
        $apiSecret = config('services.cloudinary.api_secret');

        if (! $cloudName || ! $apiKey || ! $apiSecret) {
            return;
        }

        $path = parse_url($photoUrl, PHP_URL_PATH);
        if (! is_string($path) || ! str_contains($path, '/image/upload/')) {
            return;
        }

        $assetPath = substr($path, strpos($path, '/image/upload/') + strlen('/image/upload/'));
        $assetPath = preg_replace('/^v\d+\//', '', $assetPath);
        $publicId = preg_replace('/\.[^.]+$/', '', $assetPath);
        $timestamp = time();
        $signature = sha1("public_id={$publicId}&timestamp={$timestamp}" . $apiSecret);

        Http::withOptions([
            'verify' => config('services.cloudinary.ca_bundle') ?: true,
        ])->asForm()->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/destroy", [
            'public_id' => $publicId,
            'api_key' => $apiKey,
            'timestamp' => $timestamp,
            'signature' => $signature,
        ]);
    }

    /**
     * POST /api/profile/send-verification
     * Mengirim kode verifikasi email kepada pengguna.
     */
    public function sendVerificationEmail(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->isEmailVerified()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Email sudah terverifikasi.',
            ], 409);
        }

        $rateLimitKey = 'email-verification-send:hourly:'.$user->id;
        if (RateLimiter::tooManyAttempts($rateLimitKey, 3)) {
            return response()->json(['status' => 'error', 'message' => 'Maksimal 3 permintaan kode verifikasi dalam satu jam. Silakan coba lagi nanti.'], 429);
        }
        RateLimiter::hit($rateLimitKey, 3600);
        $code = (string) random_int(100000, 999999);
        $user->update([
            'email_verification_token' => Hash::make($code),
            'email_verification_expires_at' => now()->addMinutes(10),
        ]);
        Mail::to($user->email)->send(new EmailVerificationCodeMail($user->name, $code));

        return response()->json([
            'status'  => 'success',
            'message' => 'Kode verifikasi 6 digit telah dikirim ke alamat email Anda.',
        ]);
    }

    /**
     * POST /api/profile/verify-email
     * Memverifikasi email menggunakan token.
     */
    public function verifyEmail(VerifyEmailRequest $request): JsonResponse
    {
        $user = $request->user();
        $token = $request->validated()['token'];
        $rateLimitKey = 'email-verification-check:'.$user->id;

        if (RateLimiter::tooManyAttempts($rateLimitKey, 5)) {
            return response()->json(['status' => 'error', 'message' => 'Terlalu banyak percobaan. Minta kode baru dan coba lagi nanti.'], 429);
        }

        if ($user->isEmailVerified()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Email sudah terverifikasi sebelumnya.',
            ], 409);
        }

        if (! $user->email_verification_token
            || ! $user->email_verification_expires_at
            || $user->email_verification_expires_at->isPast()
            || ! Hash::check($token, $user->email_verification_token)) {
            RateLimiter::hit($rateLimitKey, 600);
            return response()->json([
                'status'  => 'error',
                'message' => 'Token verifikasi tidak valid atau sudah kadaluarsa.',
            ], 422);
        }

        $user->update([
            'email_verified_at'         => now(),
            'email_verification_token'  => null,
            'email_verification_expires_at' => null,
        ]);
        RateLimiter::clear($rateLimitKey);

        return response()->json([
            'status'  => 'success',
            'message' => 'Email berhasil diverifikasi.',
        ]);
    }
}
