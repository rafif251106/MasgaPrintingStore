<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DiscountRule;
use App\Models\PromoCode;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PromoCodeController extends Controller
{
    /**
     * GET /api/admin/promo-codes
     */
    public function index(): JsonResponse
    {
        $codes = PromoCode::with('discountRule:id,name,discount_type,discount_value')
            ->orderBy('id', 'desc')
            ->paginate(20);

        return response()->json([
            'status' => 'success',
            'data'   => $codes,
        ]);
    }

    /**
     * POST /api/admin/promo-codes
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'discount_rule_id' => ['required', 'exists:discount_rules,id'],
            'code'             => ['required', 'string', 'max:50', 'unique:promo_codes,code'],
            'max_uses'         => ['nullable', 'integer', 'min:1'],
            'is_active'        => ['sometimes', 'boolean'],
        ], [
            'discount_rule_id.required' => 'Aturan diskon wajib dipilih.',
            'discount_rule_id.exists'   => 'Aturan diskon tidak ditemukan.',
            'code.required'             => 'Kode promo wajib diisi.',
            'code.unique'               => 'Kode promo sudah digunakan.',
            'max_uses.min'              => 'Batas penggunaan minimal 1.',
        ]);

        $code = PromoCode::create([
            'discount_rule_id' => $validated['discount_rule_id'],
            'code'             => strtoupper($validated['code']),
            'max_uses'         => $validated['max_uses'] ?? null,
            'used_count'       => 0,
            'is_active'        => $validated['is_active'] ?? true,
            'created_at'       => now(),
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Kode promo berhasil dibuat.',
            'data'    => $code->load('discountRule:id,name'),
        ], 201);
    }

    /**
     * GET /api/admin/promo-codes/{id}
     */
    public function show(int $id): JsonResponse
    {
        $code = PromoCode::with('discountRule')->find($id);

        if (! $code) {
            return response()->json(['status' => 'error', 'message' => 'Kode promo tidak ditemukan.'], 404);
        }

        return response()->json(['status' => 'success', 'data' => $code]);
    }

    /**
     * PUT/PATCH /api/admin/promo-codes/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $code = PromoCode::find($id);
        if (! $code) {
            return response()->json(['status' => 'error', 'message' => 'Kode promo tidak ditemukan.'], 404);
        }

        $validated = $request->validate([
            'code'      => ['sometimes', 'string', 'max:50', "unique:promo_codes,code,{$id}"],
            'max_uses'  => ['sometimes', 'nullable', 'integer', 'min:1'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['code'])) {
            $validated['code'] = strtoupper($validated['code']);
        }

        $code->update($validated);

        return response()->json([
            'status'  => 'success',
            'message' => 'Kode promo berhasil diperbarui.',
            'data'    => $code->fresh(),
        ]);
    }

    /**
     * DELETE /api/admin/promo-codes/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $code = PromoCode::find($id);
        if (! $code) {
            return response()->json(['status' => 'error', 'message' => 'Kode promo tidak ditemukan.'], 404);
        }

        $code->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Kode promo berhasil dihapus.',
        ]);
    }

    /**
     * PATCH /api/admin/promo-codes/{id}/toggle-active
     */
    public function toggleActive(int $id): JsonResponse
    {
        $code = PromoCode::find($id);
        if (! $code) {
            return response()->json(['status' => 'error', 'message' => 'Kode promo tidak ditemukan.'], 404);
        }

        $code->update(['is_active' => ! $code->is_active]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Status kode promo berhasil diubah.',
            'data'    => ['id' => $code->id, 'is_active' => $code->fresh()->is_active],
        ]);
    }
}
