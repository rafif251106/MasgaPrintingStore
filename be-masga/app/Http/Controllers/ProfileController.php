<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Http\Requests\UploadPhotoRequest;
use App\Http\Requests\VerifyEmailRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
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
     * Mengirim (simulasi) email verifikasi ke pengguna.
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

        // Generate token verifikasi unik (64 karakter hex)
        $token = bin2hex(random_bytes(32));
        $user->update(['email_verification_token' => $token]);

        // Di implementasi nyata: kirim email menggunakan Mail::to($user)->send(new VerifyEmailMail($token))
        // Untuk saat ini token dikembalikan di response (hanya untuk development/testing)
        return response()->json([
            'status'  => 'success',
            'message' => 'Email verifikasi telah dikirimkan ke ' . $user->email,
            'data'    => [
                // Hapus baris ini di production — hanya untuk keperluan testing
                'verification_token' => $token,
            ],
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

        if ($user->isEmailVerified()) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Email sudah terverifikasi sebelumnya.',
            ], 409);
        }

        if (! $user->email_verification_token || ! hash_equals($user->email_verification_token, $token)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Token verifikasi tidak valid atau sudah kadaluarsa.',
            ], 422);
        }

        $user->update([
            'email_verified_at'         => now(),
            'email_verification_token'  => null,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Email berhasil diverifikasi.',
        ]);
    }
}
