<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDiscountRuleRequest;
use App\Http\Requests\UpdateDiscountRuleRequest;
use App\Models\DiscountRule;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DiscountRuleController extends Controller
{
    /**
     * GET /api/admin/products/{productId}/discount-rules
     * Menampilkan semua aturan diskon milik suatu produk.
     */
    public function index(int $productId): JsonResponse
    {
        $product = Product::find($productId);

        if (! $product) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $rules = $product->discountRules()->orderBy('id', 'desc')->get();

        return response()->json([
            'status'  => 'success',
            'message' => 'Daftar aturan diskon produk berhasil diambil.',
            'data'    => $rules->map(fn (DiscountRule $rule) => $this->formatRule($rule)),
        ]);
    }

    /**
     * POST /api/admin/products/{productId}/discount-rules
     * Menambahkan aturan diskon baru untuk produk.
     */
    public function store(StoreDiscountRuleRequest $request, int $productId): JsonResponse
    {
        $product = Product::find($productId);

        if (! $product) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $rule = $product->discountRules()->create([
            'name'            => $request->validated('name'),
            'condition_type'  => $request->validated('condition_type'),
            'condition_value' => $request->validated('condition_value'),
            'discount_type'   => $request->validated('discount_type'),
            'discount_value'  => $request->validated('discount_value'),
            'is_active'       => $request->validated('is_active', true),
            'created_at'      => now(),
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Aturan diskon otomatis berhasil ditambahkan.',
            'data'    => $this->formatRule($rule),
        ], 201);
    }

    /**
     * GET /api/admin/discount-rules/{id}
     * Menampilkan detail satu aturan diskon.
     */
    public function show(int $id): JsonResponse
    {
        $rule = DiscountRule::with('product')->find($id);

        if (! $rule) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Aturan diskon tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Detail aturan diskon berhasil diambil.',
            'data'    => $this->formatRule($rule),
        ]);
    }

    /**
     * PUT/PATCH /api/admin/discount-rules/{id}
     * Memperbarui aturan diskon.
     */
    public function update(UpdateDiscountRuleRequest $request, int $id): JsonResponse
    {
        $rule = DiscountRule::find($id);

        if (! $rule) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Aturan diskon tidak ditemukan.',
            ], 404);
        }

        $rule->update($request->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Aturan diskon berhasil diperbarui.',
            'data'    => $this->formatRule($rule->fresh()),
        ]);
    }

    /**
     * DELETE /api/admin/discount-rules/{id}
     * Menghapus aturan diskon.
     */
    public function destroy(int $id): JsonResponse
    {
        $rule = DiscountRule::find($id);

        if (! $rule) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Aturan diskon tidak ditemukan.',
            ], 404);
        }

        $rule->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Aturan diskon berhasil dihapus.',
        ]);
    }

    /**
     * PATCH /api/admin/discount-rules/{id}/toggle-active
     * Mengaktifkan atau menonaktifkan aturan diskon.
     */
    public function toggleActive(int $id): JsonResponse
    {
        $rule = DiscountRule::find($id);

        if (! $rule) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Aturan diskon tidak ditemukan.',
            ], 404);
        }

        $rule->update(['is_active' => ! $rule->is_active]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Status aktif aturan diskon berhasil diubah.',
            'data'    => $this->formatRule($rule->fresh()),
        ]);
    }

    private function formatRule(DiscountRule $rule): array
    {
        return [
            'id'              => $rule->id,
            'product_id'      => $rule->product_id,
            'name'            => $rule->name,
            'condition_type'  => $rule->condition_type,
            'condition_value' => (float) $rule->condition_value,
            'discount_type'   => $rule->discount_type,
            'discount_value'  => (float) $rule->discount_value,
            'is_active'       => (bool) $rule->is_active,
            'created_at'      => $rule->created_at?->toISOString(),
            'product'         => $rule->relationLoaded('product') && $rule->product ? [
                'id'   => $rule->product->id,
                'name' => $rule->product->name,
            ] : null,
        ];
    }
}
