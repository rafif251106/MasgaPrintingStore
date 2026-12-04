<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\StoreSetting;
use App\Support\ProductPresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    /**
     * GET /api/home
     * Data beranda publik: status toko, kategori, produk terbaru, dan promo.
     */
    public function index(): JsonResponse
    {
        $holidayService = app(\App\Services\StoreHolidayService::class);
        $holidayStatus = $holidayService->getHolidayStatus();
        $store = StoreSetting::query()->orderByDesc('updated_at')->first();

        $categories = Category::query()
            ->withCount([
                'products' => fn (Builder $products) => $products->where('is_active', true),
            ])
            ->orderBy('name')
            ->get()
            ->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'products_count' => (int) $category->products_count,
            ])
            ->values();

        $baseQuery = Product::query()
            ->active()
            ->withQuantitySold()
            ->with([
                'category:id,name,slug',
                'variants' => fn ($variants) => $variants
                    ->where('is_active', true)
                    ->orderBy('price'),
                'designTemplates' => fn ($templates) => $templates
                    ->where('is_active', true)
                    ->orderBy('id'),
            ]);

        $newProducts = (clone $baseQuery)
            ->latest('created_at')
            ->limit(8)
            ->get();

        $promoProducts = (clone $baseQuery)
            ->whereHas('discountRules', fn (Builder $rules) => $rules->where('is_active', true))
            ->latest('created_at')
            ->limit(4)
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Data beranda berhasil diambil.',
            'data' => [
                'store' => [
                    'is_holiday' => (bool) ($holidayStatus['is_holiday'] ?? false),
                    'is_open' => (bool) ($holidayStatus['is_open'] ?? true),
                    'can_checkout' => (bool) ($holidayStatus['can_checkout'] ?? true),
                    'holiday_message' => $holidayStatus['holiday_message'],
                    'holiday_start' => $holidayStatus['holiday_start'] ?? null,
                    'holiday_end' => $holidayStatus['holiday_end'] ?? null,
                    'auto_cancel_hours' => (int) ($store?->auto_cancel_hours ?? 24),
                    'updated_at' => $store?->updated_at,
                ],
                'stats' => [
                    'total_products' => Product::query()->active()->count(),
                    'total_categories' => Category::query()->count(),
                ],
                'categories' => $categories,
                'new_products' => $newProducts
                    ->map(fn (Product $product) => ProductPresenter::summary($product))
                    ->values(),
                'promo_products' => $promoProducts
                    ->map(fn (Product $product) => ProductPresenter::summary($product))
                    ->values(),
            ],
        ]);
    }
}
