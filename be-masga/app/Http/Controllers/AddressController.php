<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAddressRequest;
use App\Http\Requests\UpdateAddressRequest;
use App\Models\Address;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    /**
     * GET /api/addresses
     * Menampilkan semua alamat milik pengguna yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $addresses = $request->user()
            ->addresses()
            ->orderByDesc('is_default')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'status'  => 'success',
            'message' => 'Daftar alamat berhasil diambil.',
            'data'    => $addresses,
        ]);
    }

    /**
     * POST /api/addresses
     * Membuat alamat baru untuk pengguna yang sedang login.
     */
    public function store(StoreAddressRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $this->sanitizeAddressInput($request->validated());

        $newAddress = null;

        DB::transaction(function () use ($user, &$validated, &$newAddress) {
            // Jika ini adalah alamat pertama pengguna, otomatis jadikan default
            if ($user->addresses()->count() === 0) {
                $validated['is_default'] = true;
            }

            // Jika alamat baru ditandai sebagai default, hapus default yang lama
            if (! empty($validated['is_default'])) {
                $user->addresses()->where('is_default', true)->update(['is_default' => false]);
            }

            $newAddress = $user->addresses()->create($validated);
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Alamat baru berhasil ditambahkan.',
            'data'    => $newAddress,
        ], 201);
    }

    /**
     * GET /api/addresses/{id}
     * Menampilkan detail satu alamat berdasarkan ID.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $address = $request->user()->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Detail alamat berhasil diambil.',
            'data'    => $address,
        ]);
    }

    /**
     * PUT /api/addresses/{id}
     * Memperbarui data alamat tertentu milik pengguna yang sedang login.
     */
    public function update(UpdateAddressRequest $request, int $id): JsonResponse
    {
        $user = $request->user();
        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        $validated = $this->sanitizeAddressInput($request->validated());

        DB::transaction(function () use ($user, $address, $validated) {
            // Jika alamat ini dijadikan default, hapus default dari alamat lain
            if (isset($validated['is_default']) && $validated['is_default'] === true) {
                $user->addresses()
                    ->where('id', '!=', $address->id)
                    ->where('is_default', true)
                    ->update(['is_default' => false]);
            }

            $address->update($validated);
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Alamat berhasil diperbarui.',
            'data'    => $address->fresh(),
        ]);
    }

    /**
     * DELETE /api/addresses/{id}
     * Menghapus alamat tertentu milik pengguna yang sedang login.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        $wasDefault = $address->is_default;
        $address->delete();

        // Jika alamat yang dihapus adalah default, otomatis set alamat pertama sebagai default baru
        if ($wasDefault) {
            $nextAddress = $user->addresses()->orderByDesc('created_at')->first();
            if ($nextAddress) {
                $nextAddress->update(['is_default' => true]);
            }
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Alamat berhasil dihapus.',
        ]);
    }

    /**
     * PATCH /api/addresses/{id}/set-default
     * Menetapkan satu alamat sebagai alamat utama (default).
     */
    public function setDefault(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $address = $user->addresses()->find($id);

        if (! $address) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Alamat tidak ditemukan.',
            ], 404);
        }

        DB::transaction(function () use ($user, $address) {
            $user->addresses()->where('is_default', true)->update(['is_default' => false]);
            $address->update(['is_default' => true]);
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Alamat "' . $address->label . '" berhasil dijadikan alamat utama.',
            'data'    => $address->fresh(),
        ]);
    }

    /**
     * Sanitasi input alamat untuk mencegah XSS.
     */
    private function sanitizeAddressInput(array $data): array
    {
        $stringFields = ['label', 'recipient_name', 'province', 'city', 'district', 'sub_district', 'postal_code', 'full_address'];

        foreach ($stringFields as $field) {
            if (isset($data[$field])) {
                $data[$field] = strip_tags(htmlspecialchars_decode(strip_tags($data[$field])));
            }
        }

        return $data;
    }
}
