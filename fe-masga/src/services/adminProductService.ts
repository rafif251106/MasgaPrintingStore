import { request, ApiResponse } from './apiClient';
import {
  AdminProductSummary,
  AdminProductDetail,
  AdminProductStats,
  AdminCategory,
  CreateProductPayload,
  UpdateProductPayload,
  AdminProductsResponse,
  AdminProductDetailResponse,
  AdminProductStatsResponse,
  AdminCategoriesResponse,
} from '@/types/adminProduct';

/**
 * Fallback Mock Data Categories sesuai database seeder be-masga
 */
export const MOCK_CATEGORIES: AdminCategory[] = [
  { id: 1, name: 'Stiker Die Cut', slug: 'stiker-die-cut', is_active: true },
  { id: 2, name: 'Stiker Label', slug: 'stiker-label', is_active: true },
  { id: 3, name: 'Stiker Vinyl', slug: 'stiker-vinyl', is_active: true },
  { id: 4, name: 'Label Kemasan', slug: 'label-kemasan', is_active: true },
  { id: 5, name: 'Stiker Hologram', slug: 'stiker-hologram', is_active: true },
  { id: 6, name: 'Stiker Transparan', slug: 'stiker-transparan', is_active: true },
];

/**
 * Fallback Mock Data Products sesuai spesifikasi UMKM Masga Printing
 */
let memoryProducts: AdminProductSummary[] = [
  {
    id: 1,
    category_id: 1,
    category: { id: 1, name: 'Stiker Die Cut', slug: 'stiker-die-cut' },
    name: 'Stiker Die Cut Astronaut',
    description: 'Stiker die cut presisi dengan bahan vinyl waterproof anti luntur dan tahan goresan.',
    image_url: '/images/products/astronaut.webp',
    low_stock_threshold: 10,
    is_active: true,
    price_min: 25000,
    price_max: 35000,
    total_stock: 450,
    variants_count: 2,
    active_variants_count: 2,
    has_low_stock: false,
    variants: [
      {
        id: 101,
        product_id: 1,
        size_label: '5 x 5 cm',
        width_mm: 50,
        height_mm: 50,
        weight_gram: 2,
        price: 25000,
        cost_price: 15000,
        margin: 10000,
        stock: 300,
        is_active: true,
        is_low_stock: false,
      },
      {
        id: 102,
        product_id: 1,
        size_label: '8 x 8 cm',
        width_mm: 80,
        height_mm: 80,
        weight_gram: 4,
        price: 35000,
        cost_price: 20000,
        margin: 15000,
        stock: 150,
        is_active: true,
        is_low_stock: false,
      },
    ],
    created_at: '2026-11-04 10:00:00',
    updated_at: '2026-11-06 14:00:00',
  },
  {
    id: 2,
    category_id: 2,
    category: { id: 2, name: 'Stiker Label', slug: 'stiker-label' },
    name: 'Stiker Logo Custom',
    description: 'Cetak logo brand atau bisnis UMKM Anda dalam bentuk stiker bulat atau persegi kiss-cut.',
    image_url: '/images/products/logo-custom.webp',
    low_stock_threshold: 20,
    is_active: true,
    price_min: 15000,
    price_max: 28000,
    total_stock: 1200,
    variants_count: 2,
    active_variants_count: 2,
    has_low_stock: false,
    variants: [
      {
        id: 103,
        product_id: 2,
        size_label: 'Bulat Diameter 4 cm',
        width_mm: 40,
        height_mm: 40,
        weight_gram: 1,
        price: 15000,
        cost_price: 8000,
        margin: 7000,
        stock: 800,
        is_active: true,
        is_low_stock: false,
      },
      {
        id: 104,
        product_id: 2,
        size_label: 'Bulat Diameter 6 cm',
        width_mm: 60,
        height_mm: 60,
        weight_gram: 2,
        price: 28000,
        cost_price: 15000,
        margin: 13000,
        stock: 400,
        is_active: true,
        is_low_stock: false,
      },
    ],
    created_at: '2026-11-04 11:30:00',
    updated_at: '2026-11-06 11:00:00',
  },
  {
    id: 3,
    category_id: 3,
    category: { id: 3, name: 'Stiker Vinyl', slug: 'stiker-vinyl' },
    name: 'Stiker Vinyl Premium',
    description: 'Bahan vinyl tebal dengan laminasi glossy/doff pilihan, tahan panas dan tahan air dingin.',
    image_url: '/images/products/vinyl-premium.webp',
    low_stock_threshold: 15,
    is_active: true,
    price_min: 30000,
    price_max: 55000,
    total_stock: 4, // Low stock demo!
    variants_count: 1,
    active_variants_count: 1,
    has_low_stock: true,
    variants: [
      {
        id: 105,
        product_id: 3,
        size_label: 'A6 (10.5 x 14.8 cm)',
        width_mm: 105,
        height_mm: 148,
        weight_gram: 12,
        price: 30000,
        cost_price: 18000,
        margin: 12000,
        stock: 4,
        is_active: true,
        is_low_stock: true,
      },
    ],
    created_at: '2026-11-05 09:15:00',
    updated_at: '2026-11-06 16:20:00',
  },
  {
    id: 4,
    category_id: 4,
    category: { id: 4, name: 'Label Kemasan', slug: 'label-kemasan' },
    name: 'Label Kemasan Kraft',
    description: 'Stiker kertas kraft cokelat bergaya vintage natural untuk toples, box kue, dan packaging UMKM.',
    image_url: '/images/products/kraft.webp',
    low_stock_threshold: 10,
    is_active: true,
    price_min: 12000,
    price_max: 22000,
    total_stock: 650,
    variants_count: 1,
    active_variants_count: 1,
    has_low_stock: false,
    variants: [
      {
        id: 106,
        product_id: 4,
        size_label: 'Persegi 6 x 6 cm',
        width_mm: 60,
        height_mm: 60,
        weight_gram: 3,
        price: 12000,
        cost_price: 6500,
        margin: 5500,
        stock: 650,
        is_active: true,
        is_low_stock: false,
      },
    ],
    created_at: '2026-11-05 14:00:00',
    updated_at: '2026-11-06 17:00:00',
  },
];

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('masga_auth_token');
}

export interface AdminProductFilter {
  q?: string;
  category_id?: number | string;
  is_active?: boolean;
  low_stock?: boolean;
  sort?: string;
}

export const adminProductService = {
  /**
   * Mengambil statistik ringkas produk admin (GET /api/admin/products/stats)
   */
  async getStats(): Promise<ApiResponse<AdminProductStats>> {
    const token = getStoredToken();
    const res = await request<AdminProductStatsResponse>('/admin/products/stats', { method: 'GET' }, token);

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    // Fallback Mock Stats
    const totalVariants = memoryProducts.reduce((acc, p) => acc + (p.variants?.length || 0), 0);
    const totalStock = memoryProducts.reduce((acc, p) => acc + p.total_stock, 0);
    const lowStockCount = memoryProducts.filter((p) => p.has_low_stock).length;

    return {
      success: true,
      data: {
        total_products: memoryProducts.length,
        active_products: memoryProducts.filter((p) => p.is_active).length,
        inactive_products: memoryProducts.filter((p) => !p.is_active).length,
        low_stock_products: lowStockCount,
        total_categories: MOCK_CATEGORIES.length,
        total_variants: totalVariants,
        total_stock: totalStock,
      },
    };
  },

  /**
   * Mengambil daftar produk admin (GET /api/admin/products)
   */
  async getProducts(filters?: AdminProductFilter): Promise<ApiResponse<AdminProductSummary[]>> {
    const token = getStoredToken();
    const params = new URLSearchParams();

    if (filters?.q) params.append('q', filters.q);
    if (filters?.category_id) params.append('category_id', String(filters.category_id));
    if (filters?.is_active !== undefined) params.append('is_active', filters.is_active ? '1' : '0');
    if (filters?.low_stock) params.append('low_stock', '1');
    if (filters?.sort) params.append('sort', filters.sort);

    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await request<AdminProductsResponse>(`/admin/products${queryStr}`, { method: 'GET' }, token);

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    // Fallback Mock Filtering
    let filtered = [...memoryProducts];

    if (filters?.q) {
      const qLower = filters.q.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(qLower) ||
          p.category?.name.toLowerCase().includes(qLower) ||
          p.description?.toLowerCase().includes(qLower)
      );
    }

    if (filters?.category_id) {
      filtered = filtered.filter((p) => String(p.category_id) === String(filters.category_id));
    }

    if (filters?.is_active !== undefined) {
      filtered = filtered.filter((p) => p.is_active === filters.is_active);
    }

    if (filters?.low_stock) {
      filtered = filtered.filter((p) => p.has_low_stock);
    }

    if (filters?.sort) {
      if (filters.sort === 'price_asc') {
        filtered.sort((a, b) => (a.price_min || 0) - (b.price_min || 0));
      } else if (filters.sort === 'price_desc') {
        filtered.sort((a, b) => (b.price_max || 0) - (a.price_max || 0));
      } else if (filters.sort === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      } else if (filters.sort === 'stock_asc') {
        filtered.sort((a, b) => a.total_stock - b.total_stock);
      } else if (filters.sort === 'stock_desc') {
        filtered.sort((a, b) => b.total_stock - a.total_stock);
      }
    }

    return { success: true, data: filtered };
  },

  /**
   * Detail satu produk (GET /api/admin/products/{id})
   */
  async getProductById(id: number): Promise<ApiResponse<AdminProductDetail>> {
    const token = getStoredToken();
    const res = await request<AdminProductDetailResponse>(`/admin/products/${id}`, { method: 'GET' }, token);

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    const found = memoryProducts.find((p) => p.id === id);
    if (!found) {
      return { success: false, error: 'Produk tidak ditemukan.' };
    }

    return {
      success: true,
      data: {
        ...found,
        design_templates: [],
      },
    };
  },

  /**
   * Tambah produk baru (POST /api/admin/products)
   */
  async createProduct(payload: CreateProductPayload): Promise<ApiResponse<AdminProductDetail>> {
    const token = getStoredToken();
    const res = await request<AdminProductDetailResponse>(
      '/admin/products',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    // Mock In-Memory Creation
    const category = MOCK_CATEGORIES.find((c) => c.id === payload.category_id);
    const newId = memoryProducts.length ? Math.max(...memoryProducts.map((p) => p.id)) + 1 : 1;

    const prices = payload.variants.map((v) => v.price);
    const totalStock = payload.variants.reduce((acc, v) => acc + (v.stock || 0), 0);
    const threshold = payload.low_stock_threshold ?? 5;

    const newProduct: AdminProductSummary = {
      id: newId,
      category_id: payload.category_id,
      category: category ? { id: category.id, name: category.name, slug: category.slug } : null,
      name: payload.name,
      description: payload.description || null,
      image_url: payload.image_url || '/images/products/vinyl-premium.webp',
      low_stock_threshold: threshold,
      is_active: payload.is_active ?? true,
      price_min: prices.length ? Math.min(...prices) : null,
      price_max: prices.length ? Math.max(...prices) : null,
      total_stock: totalStock,
      variants_count: payload.variants.length,
      active_variants_count: payload.variants.length,
      has_low_stock: payload.variants.some((v) => v.stock <= threshold),
      variants: payload.variants.map((v, idx) => ({
        id: newId * 100 + idx + 1,
        product_id: newId,
        size_label: v.size_label,
        width_mm: v.width_mm,
        height_mm: v.height_mm,
        weight_gram: v.weight_gram,
        price: v.price,
        cost_price: v.cost_price,
        margin: v.price - v.cost_price,
        stock: v.stock,
        is_active: v.is_active ?? true,
        is_low_stock: v.stock <= threshold,
      })),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    memoryProducts = [newProduct, ...memoryProducts];

    return {
      success: true,
      data: {
        ...newProduct,
        design_templates: [],
      },
    };
  },

  /**
   * Perbarui produk (PUT /api/admin/products/{id})
   */
  async updateProduct(id: number, payload: UpdateProductPayload): Promise<ApiResponse<AdminProductDetail>> {
    const token = getStoredToken();
    const res = await request<AdminProductDetailResponse>(
      `/admin/products/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    );

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    // Mock In-Memory Update
    const idx = memoryProducts.findIndex((p) => p.id === id);
    if (idx === -1) {
      return { success: false, error: 'Produk tidak ditemukan.' };
    }

    const existing = memoryProducts[idx];
    const category = payload.category_id
      ? MOCK_CATEGORIES.find((c) => c.id === payload.category_id)
      : existing.category;

    const threshold = payload.low_stock_threshold ?? existing.low_stock_threshold;

    let updatedVariants = existing.variants;
    if (payload.variants) {
      updatedVariants = payload.variants.map((v, i) => ({
        id: (v as { id?: number }).id || id * 100 + i + 1,
        product_id: id,
        size_label: v.size_label,
        width_mm: v.width_mm,
        height_mm: v.height_mm,
        weight_gram: v.weight_gram,
        price: v.price,
        cost_price: v.cost_price,
        margin: v.price - v.cost_price,
        stock: v.stock,
        is_active: v.is_active ?? true,
        is_low_stock: v.stock <= threshold,
      }));
    }

    const prices = updatedVariants.map((v) => v.price);
    const totalStock = updatedVariants.reduce((acc, v) => acc + v.stock, 0);

    const updated: AdminProductSummary = {
      ...existing,
      name: payload.name ?? existing.name,
      description: payload.description !== undefined ? payload.description : existing.description,
      category_id: payload.category_id ?? existing.category_id,
      category: category ? { id: category.id, name: category.name, slug: category.slug } : existing.category,
      image_url: payload.image_url ?? existing.image_url,
      low_stock_threshold: threshold,
      is_active: payload.is_active ?? existing.is_active,
      price_min: prices.length ? Math.min(...prices) : null,
      price_max: prices.length ? Math.max(...prices) : null,
      total_stock: totalStock,
      variants_count: updatedVariants.length,
      active_variants_count: updatedVariants.filter((v) => v.is_active).length,
      has_low_stock: updatedVariants.some((v) => v.stock <= threshold),
      variants: updatedVariants,
      updated_at: new Date().toISOString(),
    };

    memoryProducts[idx] = updated;

    return {
      success: true,
      data: {
        ...updated,
        design_templates: [],
      },
    };
  },

  /**
   * Toggle status aktif/nonaktif produk (PATCH /api/admin/products/{id}/toggle-active)
   */
  async toggleActive(id: number): Promise<ApiResponse<{ id: number; is_active: boolean }>> {
    const token = getStoredToken();
    const res = await request<{ status: string; data?: { id: number; is_active: boolean } }>(
      `/admin/products/${id}/toggle-active`,
      { method: 'PATCH' },
      token
    );

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    // Mock In-Memory Toggle
    const p = memoryProducts.find((item) => item.id === id);
    if (!p) return { success: false, error: 'Produk tidak ditemukan.' };

    p.is_active = !p.is_active;
    return { success: true, data: { id: p.id, is_active: p.is_active } };
  },

  /**
   * Hapus produk (DELETE /api/admin/products/{id})
   */
  async deleteProduct(id: number): Promise<ApiResponse<null>> {
    const token = getStoredToken();
    const res = await request<null>(`/admin/products/${id}`, { method: 'DELETE' }, token);

    if (res.success) {
      return { success: true, data: null };
    }

    // Mock In-Memory Delete
    memoryProducts = memoryProducts.filter((p) => p.id !== id);
    return { success: true, data: null };
  },

  /**
   * Ambil daftar kategori produk untuk dropdown form (GET /api/admin/categories)
   */
  async getCategories(): Promise<ApiResponse<AdminCategory[]>> {
    const token = getStoredToken();
    const res = await request<AdminCategoriesResponse>('/admin/categories', { method: 'GET' }, token);

    if (res.success && res.data?.data) {
      return { success: true, data: res.data.data };
    }

    return { success: true, data: MOCK_CATEGORIES };
  },
};

