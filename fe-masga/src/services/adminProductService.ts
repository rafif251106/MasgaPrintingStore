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

function failed<T>(error: string, status?: number): ApiResponse<T> {
  return { success: false, error, status };
}

export const adminProductService = {
  async getStats(): Promise<ApiResponse<AdminProductStats>> {
    const res = await request<AdminProductStatsResponse>('/admin/products/stats', { method: 'GET' }, getStoredToken());
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal memuat statistik produk.', res.status);
  },

  async getProducts(filters?: AdminProductFilter): Promise<ApiResponse<AdminProductSummary[]>> {
    const params = new URLSearchParams({ per_page: '100' });
    if (filters?.q) params.set('q', filters.q);
    if (filters?.category_id) params.set('category_id', String(filters.category_id));
    if (filters?.is_active !== undefined) params.set('is_active', filters.is_active ? '1' : '0');
    if (filters?.low_stock) params.set('low_stock', '1');
    if (filters?.sort) params.set('sort', filters.sort);

    const res = await request<AdminProductsResponse>(`/admin/products?${params}`, { method: 'GET' }, getStoredToken());
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal memuat daftar produk.', res.status);
  },

  async getProductById(id: number): Promise<ApiResponse<AdminProductDetail>> {
    const res = await request<AdminProductDetailResponse>(`/admin/products/${id}`, { method: 'GET' }, getStoredToken());
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Produk tidak ditemukan.', res.status);
  },

  async createProduct(payload: CreateProductPayload): Promise<ApiResponse<AdminProductDetail>> {
    const res = await request<AdminProductDetailResponse>('/admin/products', {
      method: 'POST', body: JSON.stringify(payload),
    }, getStoredToken());
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal menambahkan produk.', res.status);
  },

  async updateProduct(id: number, payload: UpdateProductPayload): Promise<ApiResponse<AdminProductDetail>> {
    const res = await request<AdminProductDetailResponse>(`/admin/products/${id}`, {
      method: 'PUT', body: JSON.stringify(payload),
    }, getStoredToken());
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal memperbarui produk.', res.status);
  },

  async uploadProductImage(id: number, file: File): Promise<ApiResponse<{ id: number; image_url: string }>> {
    const body = new FormData();
    body.append('image', file);
    const res = await request<{ status: string; data?: { id: number; image_url: string } }>(
      `/admin/products/${id}/image`, { method: 'POST', body }, getStoredToken()
    );
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal mengunggah gambar produk.', res.status);
  },

  async uploadGalleryImages(id: number, files: File[]): Promise<ApiResponse<{ id: number; image_url: string; gallery_images: string[] }>> {
    const body = new FormData();
    files.forEach((file) => {
      body.append('images[]', file);
    });
    const res = await request<{ status: string; data?: { id: number; image_url: string; gallery_images: string[] } }>(
      `/admin/products/${id}/gallery-images`, { method: 'POST', body }, getStoredToken()
    );
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal mengunggah foto galeri produk.', res.status);
  },

  async setCatalogImage(id: number, imageUrl: string): Promise<ApiResponse<{ id: number; image_url: string; gallery_images: string[] }>> {
    const res = await request<{ status: string; data?: { id: number; image_url: string; gallery_images: string[] } }>(
      `/admin/products/${id}/set-catalog-image`,
      { method: 'PATCH', body: JSON.stringify({ image_url: imageUrl }) },
      getStoredToken()
    );
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal mengubah foto katalog produk.', res.status);
  },

  async toggleActive(id: number): Promise<ApiResponse<{ id: number; is_active: boolean }>> {
    const res = await request<{ status: string; data?: { id: number; is_active: boolean } }>(
      `/admin/products/${id}/toggle-active`, { method: 'PATCH' }, getStoredToken()
    );
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal mengubah status produk.', res.status);
  },

  async deleteProduct(id: number): Promise<ApiResponse<null>> {
    const res = await request<unknown>(`/admin/products/${id}`, { method: 'DELETE' }, getStoredToken());
    return res.success ? { success: true, data: null } : failed(res.error || 'Gagal menghapus produk.', res.status);
  },

  async getCategories(): Promise<ApiResponse<AdminCategory[]>> {
    const res = await request<AdminCategoriesResponse>('/admin/categories', { method: 'GET' }, getStoredToken());
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal memuat kategori produk.', res.status);
  },

  async createCategory(payload: { name: string; slug?: string }): Promise<ApiResponse<AdminCategory>> {
    const res = await request<{ status: string; data?: AdminCategory; message?: string }>(
      '/admin/categories',
      { method: 'POST', body: JSON.stringify(payload) },
      getStoredToken()
    );
    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal menambahkan kategori.', res.status);
  },
};
