<?php

namespace App\Http\Controllers;

use App\Services\DiscountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PromoCodeController extends Controller
{
    /**
     * POST /api/promo-codes/validate
     * Validasi kode promo dan hitung potongan harga.
     */
    public function validate(Request $request, DiscountService $discountService): JsonResponse
    {
        $validated = $request->validate([
            'code'       => ['required', 'string', 'max:50'],
            'cart_total' => ['required', 'numeric', 'min:0'],
        ], [
            'code.required'       => 'Kode promo wajib diisi.',
            'cart_total.required' => 'Total keranjang wajib diisi.',
            'cart_total.numeric'  => 'Total keranjang harus berupa angka.',
        ]);

        $result = $discountService->applyPromoCode($validated['code'], (float) $validated['cart_total']);

        if (! $result['success']) {
            return response()->json([
                'status'  => 'error',
                'message' => $result['message'],
            ], 422);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Kode promo valid dan berhasil diterapkan.',
            'data'    => $result,
        ]);
    }
}
