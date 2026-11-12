<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    /**
     * GET /api/cart
     * Mengambil semua item keranjang milik pengguna yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $cart = $request->user()->cart;

        if (! $cart) {
            return response()->json([
                'status'  => 'success',
                'message' => 'Keranjang belanja kosong.',
                'data'    => [],
                'summary' => [
                    'subtotal'       => 0.0,
                    'discount_total' => 0.0,
                    'grand_total'    => 0.0,
                    'has_discount'   => false,
                ],
            ]);
        }

        $discountService = app(\App\Services\DiscountService::class);
        $cartData = $discountService->calculateCart($cart);

        return response()->json([
            'status'  => 'success',
            'message' => 'Item keranjang berhasil diambil.',
            'data'    => $cartData['items'],
            'summary' => [
                'subtotal'       => $cartData['subtotal'],
                'discount_total' => $cartData['discount_total'],
                'grand_total'    => $cartData['grand_total'],
                'has_discount'   => $cartData['has_discount'],
            ],
        ]);
    }

    /**
     * POST /api/cart
     * Menambahkan item ke keranjang belanja.
     */
    public function store(StoreCartItemRequest $request): JsonResponse
    {
        $user = $request->user();
        $validated = $request->validated();
        unset($validated['product_id']);

        $cart = $user->cart ?? Cart::create(['user_id' => $user->id]);

        $existingItem = $cart->items()->where('variant_id', $validated['variant_id'])
            ->where('design_type', $validated['design_type'])
            ->when($validated['design_type'] === 'template', fn ($q) =>
                $q->where('design_template_id', $validated['design_template_id'])
            )
            ->when($validated['design_type'] === 'custom', fn ($q) =>
                $q->where('design_file_id', $validated['design_file_id'])
            )
            ->first();

        if ($existingItem) {
            $newQuantity = (int) $existingItem->quantity + (int) $validated['quantity'];
            if ($newQuantity > 99) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Jumlah item dalam keranjang melebihi batas maksimal 99.',
                ], 422);
            }

            $existingItem->update(['quantity' => $newQuantity]);

            return response()->json([
                'status'  => 'success',
                'message' => 'Jumlah item keranjang diperbarui.',
                'data'    => $existingItem->fresh(['variant.product', 'designTemplate', 'designFile']),
            ]);
        }

        $item = null;

        DB::transaction(function () use ($cart, $validated, &$item) {
            $item = $cart->items()->create($validated);
        });

        return response()->json([
            'status'  => 'success',
            'message' => 'Item berhasil ditambahkan ke keranjang.',
            'data'    => $item->fresh(['variant.product', 'designTemplate', 'designFile']),
        ], 201);
    }

    /**
     * GET /api/cart/{id}
     * Mengambil detail satu item keranjang.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $cart = $request->user()->cart;

        if (! $cart) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item keranjang tidak ditemukan.',
            ], 404);
        }

        $item = $cart->items()->with(['variant.product', 'designTemplate', 'designFile'])->find($id);

        if (! $item) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item keranjang tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Detail item keranjang berhasil diambil.',
            'data'    => $item,
        ]);
    }

    /**
     * PUT /api/cart/{id}
     * Memperbarui jumlah item keranjang.
     */
    public function update(UpdateCartItemRequest $request, int $id): JsonResponse
    {
        $cart = $request->user()->cart;

        if (! $cart) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item keranjang tidak ditemukan.',
            ], 404);
        }

        $item = $cart->items()->find($id);

        if (! $item) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item keranjang tidak ditemukan.',
            ], 404);
        }

        $item->update(['quantity' => $request->validated('quantity')]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Jumlah item keranjang diperbarui.',
            'data'    => $item->fresh(['variant.product', 'designTemplate', 'designFile']),
        ]);
    }

    /**
     * DELETE /api/cart/{id}
     * Menghapus satu item dari keranjang belanja.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $cart = $request->user()->cart;

        if (! $cart) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item keranjang tidak ditemukan.',
            ], 404);
        }

        $item = $cart->items()->find($id);

        if (! $item) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Item keranjang tidak ditemukan.',
            ], 404);
        }

        $item->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Item berhasil dihapus dari keranjang.',
        ]);
    }

    /**
     * DELETE /api/cart
     * Mengosongkan seluruh item keranjang belanja.
     */
    public function clear(Request $request): JsonResponse
    {
        $cart = $request->user()->cart;

        if ($cart) {
            $cart->items()->delete();
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Keranjang belanja dikosongkan.',
        ]);
    }
}
