<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    /**
     * GET /api/admin/categories
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $query = Category::query()
            ->withCount('products')
            ->orderBy('name');

        $search = trim((string) ($validated['q'] ?? ''));

        if ($search !== '') {
            $like = '%'.addcslashes($search, '%_\\').'%';
            $query->where('name', 'like', $like);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar kategori berhasil diambil.',
            'data' => $query->get()->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'products_count' => $category->products_count,
            ])->values(),
        ]);
    }

    /**
     * POST /api/admin/categories
     */
    public function store(StoreCategoryRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $name = strip_tags($validated['name']);

        $slug = $validated['slug'] ?? null;
        $slug = $slug ? Str::slug($slug) : Str::slug($name);
        $slug = $this->uniqueSlug($slug);

        $category = Category::create([
            'name' => $name,
            'slug' => $slug,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Kategori berhasil ditambahkan.',
            'data' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'products_count' => 0,
            ],
        ], 201);
    }

    /**
     * PUT/PATCH /api/admin/categories/{id}
     */
    public function update(UpdateCategoryRequest $request, int $id): JsonResponse
    {
        $category = Category::query()->find($id);

        if (! $category) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kategori tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validated();
        $attributes = [];

        if (array_key_exists('name', $validated)) {
            $attributes['name'] = strip_tags($validated['name']);
        }

        if (array_key_exists('slug', $validated)) {
            $slug = $validated['slug'];
            $slug = $slug ? Str::slug($slug) : Str::slug($attributes['name'] ?? $category->name);
            $attributes['slug'] = $this->uniqueSlug($slug, $category->id);
        } elseif (array_key_exists('name', $attributes) && $attributes['name'] !== $category->name) {
            $attributes['slug'] = $this->uniqueSlug(Str::slug($attributes['name']), $category->id);
        }

        $category->update($attributes);
        $category->loadCount('products');

        return response()->json([
            'status' => 'success',
            'message' => 'Kategori berhasil diperbarui.',
            'data' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'products_count' => $category->products_count,
            ],
        ]);
    }

    /**
     * DELETE /api/admin/categories/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $category = Category::query()->withCount('products')->find($id);

        if (! $category) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kategori tidak ditemukan.',
            ], 404);
        }

        if ($category->products_count > 0) {
            return response()->json([
                'status' => 'error',
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki produk.',
            ], 409);
        }

        $category->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Kategori berhasil dihapus.',
        ]);
    }

    private function uniqueSlug(string $slug, ?int $ignoreId = null): string
    {
        $base = $slug !== '' ? $slug : 'kategori';
        $candidate = $base;
        $suffix = 2;

        while (Category::query()
            ->where('slug', $candidate)
            ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
            ->exists()) {
            $candidate = $base.'-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }
}
