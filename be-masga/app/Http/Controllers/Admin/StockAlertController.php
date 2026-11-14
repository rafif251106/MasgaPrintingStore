<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\StockAlert;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StockAlertController extends Controller
{
    /**
     * GET /api/admin/stock-alerts
     * Daftar peringatan stok menipis untuk admin.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'is_read' => ['nullable', 'boolean'],
            'q' => ['nullable', 'string', 'max:100'],
            'sort' => ['nullable', 'in:latest,oldest'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        // Reconcile existing alerts and backfill variants already below
        // threshold when this module is connected to an existing database.
        ProductVariant::query()
            ->with('product:id,name,low_stock_threshold')
            ->get()
            ->each(function (ProductVariant $variant): void {
                if (! $variant->product) {
                    return;
                }

                if ((int) $variant->stock > (int) $variant->product->low_stock_threshold) {
                    StockAlert::query()
                        ->where('variant_id', $variant->id)
                        ->unread()
                        ->update(['is_read' => true]);
                } elseif (! StockAlert::query()->where('variant_id', $variant->id)->exists()) {
                    $this->generateIfNeeded($variant, $variant->product);
                }
            });

        $perPage = (int) ($validated['per_page'] ?? 15);

        $query = StockAlert::query()
            ->with(['variant.product:id,name,low_stock_threshold'])
            ->whereHas('variant.product', fn (Builder $product) => $product->whereColumn(
                'product_variants.stock', '<=', 'products.low_stock_threshold'
            ))
            ->orderBy('created_at', ($validated['sort'] ?? 'latest') === 'oldest' ? 'asc' : 'desc')
            ->orderBy('id', ($validated['sort'] ?? 'latest') === 'oldest' ? 'asc' : 'desc');

        if ($request->has('is_read')) {
            $query->where('is_read', $request->boolean('is_read'));
        }

        if (! empty($validated['q'])) {
            $like = '%'.addcslashes($validated['q'], '%_\\').'%';
            $query->whereHas('variant.product', function (Builder $product) use ($like) {
                $product->where('name', 'like', $like);
            });
        }

        $alerts = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar peringatan stok menipis berhasil diambil.',
            'data' => $alerts->getCollection()
                ->map(fn (StockAlert $alert) => $this->present($alert))
                ->values(),
            'meta' => [
                'current_page' => $alerts->currentPage(),
                'per_page' => $alerts->perPage(),
                'total' => $alerts->total(),
                'last_page' => $alerts->lastPage(),
                'from' => $alerts->firstItem(),
                'to' => $alerts->lastItem(),
            ],
            'links' => [
                'first' => $alerts->url(1),
                'last' => $alerts->url($alerts->lastPage()),
                'prev' => $alerts->previousPageUrl(),
                'next' => $alerts->nextPageUrl(),
            ],
        ]);
    }

    /**
     * PATCH /api/admin/stock-alerts/{id}/read
     * Tandai satu peringatan stok telah dibaca.
     */
    public function markRead(int $id): JsonResponse
    {
        $alert = StockAlert::query()->find($id);

        if (! $alert) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peringatan stok tidak ditemukan.',
            ], 404);
        }

        $alert->update(['is_read' => true]);

        return response()->json([
            'status' => 'success',
            'message' => 'Peringatan stok ditandai sebagai telah dibaca.',
            'data' => $this->present($alert->fresh()),
        ]);
    }

    /**
     * PATCH /api/admin/stock-alerts/read-all
     * Tandai seluruh peringatan stok yang belum dibaca sebagai telah dibaca.
     */
    public function markAllRead(): JsonResponse
    {
        StockAlert::query()->unread()->update(['is_read' => true]);

        return response()->json([
            'status' => 'success',
            'message' => 'Seluruh peringatan stok ditandai sebagai telah dibaca.',
        ]);
    }

    /**
     * Buat peringatan stok jika varian berada di bawah ambang batas dan
     * belum ada peringatan yang belum dibaca untuk varian tersebut.
     */
    public function generateIfNeeded(ProductVariant $variant, Product $product): void
    {
        if ((int) $variant->stock > (int) $product->low_stock_threshold) {
            StockAlert::query()
                ->where('variant_id', $variant->id)
                ->unread()
                ->update(['is_read' => true]);

            return;
        }

        $alreadyUnread = StockAlert::query()
            ->where('variant_id', $variant->id)
            ->where('is_read', false)
            ->exists();

        if ($alreadyUnread) {
            return;
        }

        StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => (int) $variant->stock,
            'threshold' => (int) $product->low_stock_threshold,
            'is_read' => false,
            'created_at' => now(),
        ]);
    }

    private function present(StockAlert $alert): array
    {
        $variant = $alert->relationLoaded('variant') ? $alert->variant : $alert->variant;
        $product = $variant->relationLoaded('product') ? $variant->product : $variant->product;

        return [
            'id' => $alert->id,
            'variant_id' => $variant->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'size_label' => $variant->size_label,
            'stock_at_alert' => (int) $alert->stock_at_alert,
            'threshold' => (int) $alert->threshold,
            'is_read' => $alert->is_read,
            'created_at' => $alert->created_at,
        ];
    }
}
