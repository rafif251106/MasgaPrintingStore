<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDesignTemplateRequest;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\StoreProductVariantRequest;
use App\Http\Requests\UpdateDesignTemplateRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Requests\UpdateProductVariantRequest;
use App\Http\Requests\UpdateVariantStockRequest;
use App\Http\Requests\UploadProductImageRequest;
use App\Models\DesignTemplate;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Services\ImageStorageService;
use App\Support\AdminProductPresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class ProductController extends Controller
{
    /**
     * GET /api/admin/products
     * Daftar seluruh produk (termasuk yang nonaktif) untuk panel admin.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:120'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'is_active' => ['nullable', 'boolean'],
            'low_stock' => ['nullable', 'boolean'],
            'sort' => ['nullable', 'in:latest,newest,price_asc,price_desc,name,stock_asc,stock_desc,terbaru,nama'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = (int) ($validated['per_page'] ?? 15);
        $sort = $this->normalizeSort($validated['sort'] ?? 'latest');

        $query = Product::query()->with([
            'category:id,name,slug',
            'variants' => fn ($variants) => $variants->orderBy('price'),
            'designTemplates' => fn ($templates) => $templates->orderBy('name'),
        ]);

        $this->applySearch($query, $validated['q'] ?? null);
        $this->applyCategoryFilter($query, $validated);

        if ($request->has('is_active')) {
            $query->where('is_active', $request->boolean('is_active'));
        }

        if ($request->has('low_stock') && $request->boolean('low_stock')) {
            $this->applyLowStockFilter($query);
        }

        $this->applySort($query, $sort);

        $products = $query->paginate($perPage)->withQueryString();

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar produk berhasil diambil.',
            'data' => $products->getCollection()
                ->map(fn (Product $product) => AdminProductPresenter::summary($product))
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
     * GET /api/admin/products/stats
     * Ringkasan statistik produk untuk dashboard admin.
     */
    public function stats(): JsonResponse
    {
        $lowStockQuery = Product::query();
        $this->applyLowStockFilter($lowStockQuery);

        return response()->json([
            'status' => 'success',
            'message' => 'Statistik produk berhasil diambil.',
            'data' => [
                'total_products' => Product::query()->count(),
                'active_products' => Product::query()->where('is_active', true)->count(),
                'inactive_products' => Product::query()->where('is_active', false)->count(),
                'low_stock_products' => $lowStockQuery->count(),
                'total_categories' => DB::table('categories')->count(),
                'total_variants' => ProductVariant::query()->count(),
                'total_stock' => (int) ProductVariant::query()->sum('stock'),
            ],
        ]);
    }

    /**
     * GET /api/admin/products/{id}
     * Detail produk lengkap dengan seluruh varian, template, dan aturan diskon.
     */
    public function show(int $id): JsonResponse
    {
        $product = Product::query()
            ->with($this->detailRelations())
            ->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Detail produk berhasil diambil.',
            'data' => AdminProductPresenter::detail($product),
        ]);
    }

    /**
     * POST /api/admin/products
     * Membuat produk baru beserta varian dan template desain.
     */
    public function store(StoreProductRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $variants = $validated['variants'] ?? [];
        $templates = $validated['design_templates'] ?? [];

        try {
            $product = DB::transaction(function () use ($validated, $variants, $templates) {
                $product = Product::create([
                    'category_id' => $validated['category_id'],
                    'name' => strip_tags($validated['name']),
                    'description' => isset($validated['description'])
                        ? strip_tags($validated['description'])
                        : null,
                    'image_url' => $validated['image_url']
                        ?? Product::query()
                            ->where('category_id', $validated['category_id'])
                            ->whereNotNull('image_url')
                            ->value('image_url'),
                    'gallery_images' => $validated['gallery_images'] ?? null,
                    'low_stock_threshold' => $validated['low_stock_threshold'] ?? 5,
                    'is_active' => $validated['is_active'] ?? true,
                ]);

                foreach ($variants as $variant) {
                    $product->variants()->create($this->variantAttributes($variant));
                }

                foreach ($templates as $template) {
                    $product->designTemplates()->create($this->templateAttributes($template));
                }

                return $product;
            });

            $product->load($this->detailRelations());

            return response()->json([
                'status' => 'success',
                'message' => 'Produk berhasil ditambahkan.',
                'data' => AdminProductPresenter::detail($product),
            ], 201);
        } catch (\Throwable $e) {
            // Log error for debugging
            \Log::error('Product creation failed', [
                'error' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'validated' => $validated,
                'variants_count' => count($variants),
                'templates_count' => count($templates),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menambahkan produk: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * PUT/PATCH /api/admin/products/{id}
     * Memperbarui produk. Bila field variants/design_templates dikirim,
     * daftar tersebut disinkronkan dengan data yang sudah ada.
     */
    public function update(UpdateProductRequest $request, int $id): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();

        DB::transaction(function () use ($product, $validated) {
            $product->update($this->productAttributes($validated));

            if (array_key_exists('variants', $validated)) {
                $this->syncVariants($product, $validated['variants']);
            }

            if (array_key_exists('design_templates', $validated)) {
                $this->syncTemplates($product, $validated['design_templates'] ?? []);
            }
        });

        $product->load($this->detailRelations());

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil diperbarui.',
            'data' => AdminProductPresenter::detail($product),
        ]);
    }

    /**
     * DELETE /api/admin/products/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $variantIds = $product->variants()->pluck('id')->all();

        if ($variantIds !== [] && $this->variantsAreUsed($variantIds)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak dapat dihapus karena sudah digunakan pada pesanan atau keranjang. Nonaktifkan produk sebagai gantinya.',
            ], 409);
        }

        $product->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Produk berhasil dihapus.',
        ]);
    }

    /**
     * PATCH /api/admin/products/{id}/toggle-active
     */
    public function toggleActive(int $id): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $product->update(['is_active' => ! $product->is_active]);
        $product->load($this->detailRelations());

        return response()->json([
            'status' => 'success',
            'message' => $product->is_active
                ? 'Produk berhasil diaktifkan.'
                : 'Produk berhasil dinonaktifkan.',
            'data' => AdminProductPresenter::detail($product),
        ]);
    }

    /**
     * POST /api/admin/products/{id}/image
     * Mengunggah atau mengganti gambar utama produk.
     */
    public function uploadImage(
        UploadProductImageRequest $request,
        int $id,
        ImageStorageService $images
    ): JsonResponse {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        try {
            $stored = $images->upload($request->file('image'), 'products');
        } catch (RuntimeException $exception) {
            return response()->json([
                'status' => 'error',
                'message' => $exception->getMessage(),
            ], 502);
        }

        if ($product->image_url && ! Product::query()
            ->where('image_url', $product->image_url)
            ->whereKeyNot($product->id)
            ->exists()) {
            $images->delete($product->image_url);
        }
        $product->update(['image_url' => $stored['url']]);

        return response()->json([
            'status' => 'success',
            'message' => 'Gambar produk berhasil diunggah.',
            'data' => [
                'id' => $product->id,
                'image_url' => $product->image_url,
            ],
        ]);
    }

    /**
     * DELETE /api/admin/products/{id}/image
     */
    public function deleteImage(int $id, ImageStorageService $images): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        if (! $product->image_url) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak memiliki gambar yang tersimpan.',
            ], 404);
        }

        if (! Product::query()
            ->where('image_url', $product->image_url)
            ->whereKeyNot($product->id)
            ->exists()) {
            $images->delete($product->image_url);
        }
        $product->update(['image_url' => null]);

        return response()->json([
            'status' => 'success',
            'message' => 'Gambar produk berhasil dihapus.',
        ]);
    }

    /**
     * POST /api/admin/products/{id}/gallery-images
     * Mengunggah satu atau beberapa foto untuk galeri produk (maksimal 20 foto).
     */
    public function uploadGalleryImages(Request $request, int $id, ImageStorageService $images): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $request->validate([
            'images' => ['nullable', 'array', 'max:20'],
            'images.*' => ['image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
        ]);

        $files = $request->file('images', []);
        if ($request->hasFile('image')) {
            $files[] = $request->file('image');
        }

        if (empty($files)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tidak ada file gambar yang diunggah.',
            ], 422);
        }

        $existing = is_array($product->gallery_images) ? $product->gallery_images : [];
        if ($product->image_url && ! in_array($product->image_url, $existing, true)) {
            $existing[] = $product->image_url;
        }

        if (count($existing) + count($files) > 20) {
            return response()->json([
                'status' => 'error',
                'message' => 'Jumlah foto produk maksimal 20 foto.',
            ], 422);
        }

        $uploadedUrls = [];
        foreach ($files as $file) {
            $stored = $images->upload($file, 'products');
            $uploadedUrls[] = $stored['url'];
            $existing[] = $stored['url'];
        }

        $uniqueImages = array_values(array_unique($existing));
        $updateData = ['gallery_images' => $uniqueImages];
        if (! $product->image_url && count($uniqueImages) > 0) {
            $updateData['image_url'] = $uniqueImages[0];
        }

        $product->update($updateData);

        return response()->json([
            'status' => 'success',
            'message' => count($uploadedUrls) . ' gambar berhasil ditambahkan ke galeri produk.',
            'data' => [
                'id' => $product->id,
                'image_url' => $product->image_url,
                'gallery_images' => $product->gallery_images,
            ],
        ]);
    }

    /**
     * PATCH /api/admin/products/{id}/set-catalog-image
     * Menetapkan salah satu gambar sebagai gambar utama yang tampil di katalog.
     */
    public function setCatalogImage(Request $request, int $id): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'image_url' => ['required', 'string', 'max:2048'],
        ]);

        $targetUrl = $validated['image_url'];
        $gallery = is_array($product->gallery_images) ? $product->gallery_images : [];
        if (! in_array($targetUrl, $gallery, true)) {
            $gallery[] = $targetUrl;
        }

        $product->update([
            'image_url' => $targetUrl,
            'gallery_images' => array_values(array_unique($gallery)),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Foto katalog utama berhasil diperbarui.',
            'data' => [
                'id' => $product->id,
                'image_url' => $product->image_url,
                'gallery_images' => $product->gallery_images,
            ],
        ]);
    }

    /**
     * POST /api/admin/products/{id}/variants
     */
    public function storeVariant(StoreProductVariantRequest $request, int $id): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $variant = $product->variants()->create(
            $this->variantAttributes($request->validated())
        );

        app(StockAlertController::class)->generateIfNeeded($variant, $product);

        return response()->json([
            'status' => 'success',
            'message' => 'Varian produk berhasil ditambahkan.',
            'data' => AdminProductPresenter::variant($variant, (int) $product->low_stock_threshold),
        ], 201);
    }

    /**
     * PUT/PATCH /api/admin/products/{id}/variants/{variantId}
     */
    public function updateVariant(
        UpdateProductVariantRequest $request,
        int $id,
        int $variantId
    ): JsonResponse {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $variant = $product->variants()->find($variantId);

        if (! $variant) {
            return response()->json([
                'status' => 'error',
                'message' => 'Varian produk tidak ditemukan.',
            ], 404);
        }

        $variant->update($this->variantAttributes($request->validated(), false));

        app(StockAlertController::class)->generateIfNeeded($variant->fresh(), $product);

        return response()->json([
            'status' => 'success',
            'message' => 'Varian produk berhasil diperbarui.',
            'data' => AdminProductPresenter::variant($variant->fresh(), (int) $product->low_stock_threshold),
        ]);
    }

    /**
     * DELETE /api/admin/products/{id}/variants/{variantId}
     */
    public function destroyVariant(int $id, int $variantId): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $variant = $product->variants()->find($variantId);

        if (! $variant) {
            return response()->json([
                'status' => 'error',
                'message' => 'Varian produk tidak ditemukan.',
            ], 404);
        }

        if ($this->variantsAreUsed([$variant->id])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Varian tidak dapat dihapus karena sudah digunakan pada pesanan atau keranjang. Nonaktifkan varian sebagai gantinya.',
            ], 409);
        }

        $variant->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Varian produk berhasil dihapus.',
        ]);
    }

    /**
     * PATCH /api/admin/products/{id}/variants/{variantId}/stock
     */
    public function updateVariantStock(
        UpdateVariantStockRequest $request,
        StockAlertController $stockAlertController,
        int $id,
        int $variantId
    ): JsonResponse {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $variant = $product->variants()->find($variantId);

        if (! $variant) {
            return response()->json([
                'status' => 'error',
                'message' => 'Varian produk tidak ditemukan.',
            ], 404);
        }

        $variant->update(['stock' => $request->validated()['stock']]);

        $stockAlertController->generateIfNeeded($variant->fresh(), $product);

        return response()->json([
            'status' => 'success',
            'message' => 'Stok varian berhasil diperbarui.',
            'data' => AdminProductPresenter::variant($variant->fresh(), (int) $product->low_stock_threshold),
        ]);
    }

    /**
     * PATCH /api/admin/products/{id}/variants/{variantId}/restock
     * Tambahkan jumlah stok ke stok aktual secara atomik.
     */
    public function restockVariant(
        Request $request,
        StockAlertController $stockAlertController,
        int $id,
        int $variantId
    ): JsonResponse {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
        ]);

        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $variant = DB::transaction(function () use ($product, $variantId, $validated): ?ProductVariant {
            $variant = $product->variants()->whereKey($variantId)->lockForUpdate()->first();

            if (! $variant) {
                return null;
            }

            $variant->increment('stock', (int) $validated['quantity']);

            return $variant->fresh();
        });

        if (! $variant) {
            return response()->json([
                'status' => 'error',
                'message' => 'Varian produk tidak ditemukan.',
            ], 404);
        }

        $stockAlertController->generateIfNeeded($variant, $product);

        return response()->json([
            'status' => 'success',
            'message' => 'Stok varian berhasil ditambahkan.',
            'data' => AdminProductPresenter::variant($variant, (int) $product->low_stock_threshold),
        ]);
    }

    /**
     * POST /api/admin/products/{id}/design-templates
     */
    public function storeTemplate(StoreDesignTemplateRequest $request, int $id): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $template = $product->designTemplates()->create(
            $this->templateAttributes($request->validated())
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Template desain berhasil ditambahkan.',
            'data' => AdminProductPresenter::template($template),
        ], 201);
    }

    /**
     * PUT/PATCH /api/admin/products/{id}/design-templates/{templateId}
     */
    public function updateTemplate(
        UpdateDesignTemplateRequest $request,
        int $id,
        int $templateId
    ): JsonResponse {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $template = $product->designTemplates()->find($templateId);

        if (! $template) {
            return response()->json([
                'status' => 'error',
                'message' => 'Template desain tidak ditemukan.',
            ], 404);
        }

        $template->update($request->validated());

        return response()->json([
            'status' => 'success',
            'message' => 'Template desain berhasil diperbarui.',
            'data' => AdminProductPresenter::template($template->fresh()),
        ]);
    }

    /**
     * DELETE /api/admin/products/{id}/design-templates/{templateId}
     */
    public function destroyTemplate(int $id, int $templateId): JsonResponse
    {
        $product = Product::query()->find($id);

        if (! $product) {
            return response()->json([
                'status' => 'error',
                'message' => 'Produk tidak ditemukan.',
            ], 404);
        }

        $template = $product->designTemplates()->find($templateId);

        if (! $template) {
            return response()->json([
                'status' => 'error',
                'message' => 'Template desain tidak ditemukan.',
            ], 404);
        }

        if ($this->templateIsUsed($template)) {
            $template->update(['is_active' => false]);

            return response()->json([
                'status' => 'success',
                'message' => 'Template desain dinonaktifkan karena sudah digunakan pada riwayat pesanan.',
                'data' => AdminProductPresenter::template($template->fresh()),
            ]);
        }

        $template->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Template desain berhasil dihapus.',
        ]);
    }

    /**
     * Sinkronisasi daftar varian pada saat update produk.
     */
    private function syncVariants(Product $product, array $variants): void
    {
        $submittedIds = [];

        foreach ($variants as $payload) {
            $variantId = $payload['id'] ?? null;
            unset($payload['id']);

            $attributes = $this->variantAttributes($payload);

            if ($variantId) {
                $variant = $product->variants()->find($variantId);

                if (! $variant) {
                    throw ValidationException::withMessages([
                        'variants' => ["Varian dengan ID {$variantId} tidak ditemukan pada produk ini."],
                    ]);
                }

                $variant->update($attributes);
                $submittedIds[] = $variant->id;

                continue;
            }

            $created = $product->variants()->create($attributes);
            $submittedIds[] = $created->id;
        }

        $obsolete = $product->variants()
            ->whereNotIn('id', $submittedIds === [] ? [0] : $submittedIds)
            ->get();

        foreach ($obsolete as $variant) {
            if ($this->variantsAreUsed([$variant->id])) {
                $variant->update(['is_active' => false]);

                continue;
            }

            $variant->delete();
        }
    }

    /**
     * Sinkronisasi daftar template desain pada saat update produk.
     */
    private function syncTemplates(Product $product, array $templates): void
    {
        $submittedIds = [];

        foreach ($templates as $payload) {
            $templateId = $payload['id'] ?? null;
            unset($payload['id']);

            $attributes = $this->templateAttributes($payload);

            if ($templateId) {
                $template = $product->designTemplates()->find($templateId);

                if (! $template) {
                    throw ValidationException::withMessages([
                        'design_templates' => ["Template desain dengan ID {$templateId} tidak ditemukan pada produk ini."],
                    ]);
                }

                $template->update($attributes);
                $submittedIds[] = $template->id;

                continue;
            }

            $created = $product->designTemplates()->create($attributes);
            $submittedIds[] = $created->id;
        }

        $obsolete = $product->designTemplates()
            ->whereNotIn('id', $submittedIds === [] ? [0] : $submittedIds)
            ->get();

        foreach ($obsolete as $template) {
            if ($this->templateIsUsed($template)) {
                $template->update(['is_active' => false]);

                continue;
            }

            $template->delete();
        }
    }

    private function productAttributes(array $validated): array
    {
        $attributes = Arr::only($validated, [
            'category_id',
            'name',
            'description',
            'image_url',
            'gallery_images',
            'low_stock_threshold',
            'is_active',
            'allow_custom_design',
        ]);

        if (array_key_exists('name', $attributes)) {
            $attributes['name'] = strip_tags($attributes['name']);
        }

        if (array_key_exists('description', $attributes) && $attributes['description'] !== null) {
            $attributes['description'] = strip_tags($attributes['description']);
        }

        return $attributes;
    }

    private function variantAttributes(array $payload, bool $withDefaults = true): array
    {
        $attributes = Arr::only($payload, [
            'size_label',
            'option1_name', 'option1_value', 'option2_name', 'option2_value',
            'width_mm',
            'height_mm',
            'weight_gram',
            'price',
            'cost_price',
            'stock',
            'is_active',
        ]);

        if ($withDefaults) {
            $attributes['stock'] = $attributes['stock'] ?? 0;
            $attributes['is_active'] = $attributes['is_active'] ?? true;
        }

        return $attributes;
    }

    private function templateAttributes(array $payload): array
    {
        $attributes = Arr::only($payload, ['name', 'image_url', 'is_active']);
        $attributes['image_url'] = trim((string) ($attributes['image_url'] ?? ''));
        $attributes['is_active'] = $attributes['is_active'] ?? true;

        return $attributes;
    }

    private function variantsAreUsed(array $variantIds): bool
    {
        return DB::table('order_items')->whereIn('variant_id', $variantIds)->exists()
            || DB::table('cart_items')->whereIn('variant_id', $variantIds)->exists();
    }

    private function templateIsUsed(DesignTemplate $template): bool
    {
        return DB::table('order_items')->where('design_template_id', $template->id)->exists()
            || DB::table('cart_items')->where('design_template_id', $template->id)->exists();
    }

    private function detailRelations(): array
    {
        return [
            'category:id,name,slug',
            'variants' => fn ($variants) => $variants->orderBy('price'),
            'designTemplates' => fn ($templates) => $templates->orderBy('name'),
            'discountRules' => fn ($rules) => $rules->orderByDesc('id'),
        ];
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

    private function applyLowStockFilter(Builder $query): void
    {
        $query->whereHas('variants', fn (Builder $variants) => $variants
            ->whereColumn('product_variants.stock', '<=', 'products.low_stock_threshold'));
    }

    private function applySort(Builder $query, string $sort): void
    {
        match ($sort) {
            'price_asc' => $this->orderByLowestPrice($query, 'asc'),
            'price_desc' => $this->orderByLowestPrice($query, 'desc'),
            'name' => $query->orderBy('name'),
            'stock_asc' => $this->orderByStock($query, 'asc'),
            'stock_desc' => $this->orderByStock($query, 'desc'),
            default => $query->latest('created_at')->latest('id'),
        };
    }

    private function orderByLowestPrice(Builder $query, string $direction): void
    {
        $prices = ProductVariant::query()
            ->select('product_id')
            ->selectRaw('MIN(price) as lowest_price')
            ->groupBy('product_id');

        $query->leftJoinSub($prices, 'variant_prices', function ($join) {
            $join->on('variant_prices.product_id', '=', 'products.id');
        })->orderBy('variant_prices.lowest_price', $direction);
    }

    private function orderByStock(Builder $query, string $direction): void
    {
        $stocks = ProductVariant::query()
            ->select('product_id')
            ->selectRaw('SUM(stock) as total_stock')
            ->groupBy('product_id');

        $query->leftJoinSub($stocks, 'variant_stocks', function ($join) {
            $join->on('variant_stocks.product_id', '=', 'products.id');
        })->orderBy('variant_stocks.total_stock', $direction);
    }

    private function normalizeSort(string $sort): string
    {
        return match ($sort) {
            'newest', 'terbaru' => 'latest',
            'nama' => 'name',
            default => $sort,
        };
    }
}
