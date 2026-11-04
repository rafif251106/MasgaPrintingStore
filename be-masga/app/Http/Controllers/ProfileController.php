<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Http\Requests\UploadPhotoRequest;
use App\Http\Requests\VerifyEmailRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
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
                'profile_photo_url' => $user->profile_photo_path
                    ? Storage::url($user->profile_photo_path)
                    : null,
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

        // Hapus foto lama jika ada
        if ($user->profile_photo_path && Storage::disk('public')->exists($user->profile_photo_path)) {
            Storage::disk('public')->delete($user->profile_photo_path);
        }

        $photo = $request->file('photo');
        $filename = 'profile-photos/' . $user->id . '_' . Str::uuid() . '.' . $photo->getClientOriginalExtension();
        $path = $photo->storeAs('', $filename, 'public');

        $user->update(['profile_photo_path' => $path]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Foto profil berhasil diunggah.',
            'data'    => [
                'profile_photo_url' => Storage::url($path),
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

        if (Storage::disk('public')->exists($user->profile_photo_path)) {
            Storage::disk('public')->delete($user->profile_photo_path);
        }

        $user->update(['profile_photo_path' => null]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Foto profil berhasil dihapus.',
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
