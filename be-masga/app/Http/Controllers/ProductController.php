<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Support\ProductPresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    /**
     * GET /api/products
     * Katalog produk publik (dapat diakses tanpa login).
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:120'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'min_price' => ['nullable', 'numeric', 'min:0'],
            'max_price' => ['nullable', 'numeric', 'min:0'],
            'in_stock' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'in:latest,newest,price_asc,price_desc,name,terbaru,harga_terendah,harga_tertinggi,nama'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:50'],
        ]);

        if ($this->priceRangeIsInvalid($validated)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Harga maksimum harus lebih besar atau sama dengan harga minimum.',
            ], 422);
        }

        $perPage = (int) ($validated['per_page'] ?? 12);
        $sort = $this->normalizeSort($validated['sort'] ?? 'latest');

        $query = Product::query()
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

        $this->applySearch($query, $validated['q'] ?? null);
        $this->applyCategoryFilter($query, $validated);
        $this->applyPriceFilter($query, $validated);

        if (! empty($validated['in_stock'])) {
            $query->whereHas('variants', function (Builder $variants) {
                $variants->where('is_active', true)->where('stock', '>', 0);
            });
        }

        $this->applySort($query, $sort);

        $products = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar produk berhasil diambil.',
            'data' => $products->getCollection()
                ->map(fn (Product $product) => ProductPresenter::summary($product))
                ->values(),
            'meta' => [
                'current_page' => $products->currentPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
                'last_page' => $products->lastPage(),
                'from' => $products->firstItem(),
                'to' => $products->lastItem(),
            ],
            'links' => [
                'first' => $products->url(1),
                'last' => $products->url($products->lastPage()),
                'prev' => $products->previousPageUrl(),
                'next' => $products->nextPageUrl(),
            ],
        ]);
    }

    /**
     * GET /api/products/{id}
     * Detail produk beserta varian dan template desain yang aktif.
     */
    public function show(int $id): JsonResponse
    {
        $product = Product::query()
            ->active()
            ->withQuantitySold()
            ->with([
                'category:id,name,slug',
                'variants' => fn ($variants) => $variants
                    ->where('is_active', true)
                    ->orderBy('price'),
                'designTemplates' => fn ($templates) => $templates
                    ->where('is_active', true)
                    ->orderBy('name'),
                'discountRules' => fn ($rules) => $rules
                    ->where('is_active', true),
            ])
            ->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $relatedProducts = Product::query()
            ->active()
            ->withQuantitySold()
            ->where('category_id', $product->category_id)
            ->whereKeyNot($product->getKey())
            ->with([
                'category:id,name,slug',
                'variants' => fn ($variants) => $variants
                    ->where('is_active', true)
                    ->orderBy('price'),
            ])
            ->latest('created_at')
            ->limit(4)
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Detail produk berhasil diambil.',
            'data' => array_merge(ProductPresenter::detail($product), [
                'related_products' => $relatedProducts
                    ->map(fn (Product $related) => ProductPresenter::summary($related))
                    ->values(),
            ]),
        ]);
    }

    /**
     * GET /api/categories
     * Daftar kategori beserta jumlah produk aktif.
     */
    public function categories(): JsonResponse
    {
        $categories = Category::query()
            ->withCount([
                'products' => fn (Builder $products) => $products->where('is_active', true),
            ])
            ->orderBy('name')
            ->get()
            ->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'products_count' => (int) $category->products_count,
            ])
            ->values();

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar kategori berhasil diambil.',
            'data' => $categories,
        ]);
    }

    /**
     * POST /api/admin/products/{id}/image
     * Mengunggah gambar produk ke Cloudinary.
     */
    public function uploadImage(Request $request, int $id): JsonResponse
    {
        $product = Product::find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $photo = $request->file('image');

        if (! $photo) {
            return response()->json([
                'status' => 'error',
                'message' => 'File gambar wajib disediakan.',
            ], 400);
        }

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
        $originalBasename = Str::slug($product->name) . '_' . $timestamp;
        $publicId = 'products/' . $originalBasename;
        $signature = sha1("folder=product-images&public_id={$publicId}&timestamp={$timestamp}" . $apiSecret);

        $upload = Http::withOptions([
                'verify' => config('services.cloudinary.ca_bundle') ?: true,
            ])
            ->asMultipart()
            ->attach('file', file_get_contents($photo->getRealPath()), $photo->getClientOriginalName())
            ->post("https://api.cloudinary.com/v1_1/{$cloudName}/image/upload", [
                ['name' => 'api_key', 'contents' => $apiKey],
                ['name' => 'folder', 'contents' => 'product-images'],
                ['name' => 'public_id', 'contents' => $publicId],
                ['name' => 'timestamp', 'contents' => (string) $timestamp],
                ['name' => 'signature', 'contents' => $signature],
                ['name' => 'transformation', 'contents' => 'width_500|quality_auto|format_auto'],
            ]);

        if (! $upload->successful() || ! $upload->json('secure_url')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengunggah gambar ke Cloudinary.',
            ], 502);
        }

        $imageUrl = $upload->json('secure_url');
        $product->update(['image_url' => $imageUrl]);

        return response()->json([
            'status' => 'success',
            'message' => 'Gambar produk berhasil diunggah ke Cloudinary.',
            'data' => [
                'image_url' => $imageUrl,
            ],
        ], 201);
    }

    private function applySearch(Builder $query, ?string $search): void
    {
        $search = trim((string) $search);

        if ($search === '') {
            return;
        }

        $like = '%'.addcslashes($search, '%_\\').'%';

        $query->where(function (Builder $builder) use ($like) {
            $builder->where('name', 'like', $like)
                ->orWhere('description', 'like', $like)
                ->orWhereHas('category', fn (Builder $category) => $category
                    ->where('name', 'like', $like));
        });
    }

    private function applyCategoryFilter(Builder $query, array $filters): void
    {
        if (! empty($filters['category'])) {
            $query->whereHas('category', fn (Builder $category) => $category
                ->where('slug', $filters['category']));
        }

        if (! empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }
    }

    private function applyPriceFilter(Builder $query, array $filters): void
    {
        $minPrice = $filters['min_price'] ?? null;
        $maxPrice = $filters['max_price'] ?? null;

        if ($minPrice === null && $maxPrice === null) {
            return;
        }

        $query->whereHas('variants', function (Builder $variants) use ($minPrice, $maxPrice) {
            $variants->where('is_active', true);

            if ($minPrice !== null) {
                $variants->where('price', '>=', $minPrice);
            }

            if ($maxPrice !== null) {
                $variants->where('price', '<=', $maxPrice);
            }
        });
    }

    private function applySort(Builder $query, string $sort): void
    {
        match ($sort) {
            'price_asc' => $this->orderByLowestPrice($query, 'asc'),
            'price_desc' => $this->orderByLowestPrice($query, 'desc'),
            'name' => $query->orderBy('name'),
            default => $query->latest('created_at')->latest('id'),
        };
    }

    private function orderByLowestPrice(Builder $query, string $direction): void
    {
        $prices = ProductVariant::query()
            ->select('product_id')
            ->selectRaw('MIN(price) as lowest_price')
            ->where('is_active', true)
            ->groupBy('product_id');

        $query->leftJoinSub($prices, 'variant_prices', function ($join) {
            $join->on('variant_prices.product_id', '=', 'products.id');
        })->orderBy('variant_prices.lowest_price', $direction);
    }

    private function normalizeSort(string $sort): string
    {
        return match ($sort) {
            'newest', 'terbaru' => 'latest',
            'harga_terendah' => 'price_asc',
            'harga_tertinggi' => 'price_desc',
            'nama' => 'name',
            default => $sort,
        };
    }

    private function priceRangeIsInvalid(array $filters): bool
    {
        if (! isset($filters['min_price'], $filters['max_price'])) {
            return false;
        }

        return (float) $filters['max_price'] < (float) $filters['min_price'];
    }
}
