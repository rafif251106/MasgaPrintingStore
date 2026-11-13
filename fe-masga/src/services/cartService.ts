import { ApiResponse, request } from './apiClient';
import {
  AddToCartPayload,
  CartItem,
  CartSummary,
  UpdateCartItemPayload,
} from '@/types/cart';

interface CartApiResponse<T> {
  status: string;
  message?: string;
  data: T;
  summary?: CartSummary;
}

export const cartService = {
  /**
   * Mengambil seluruh daftar item keranjang pengguna
   * GET /api/cart
   */
  async getCart(
    token: string
  ): Promise<ApiResponse<CartItem[]> & { summary?: CartSummary }> {
    const response = await request<CartApiResponse<CartItem[]>>(
      '/cart',
      { method: 'GET' },
      token
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: Array.isArray(response.data.data)
          ? response.data.data
          : [],
        summary: response.data.summary,
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal memuat keranjang belanja.',
      status: response.status,
    };
  },

  /**
   * Menambahkan item varian ke keranjang
   * POST /api/cart
   */
  async addToCart(payload: AddToCartPayload, token: string): Promise<ApiResponse<CartItem>> {
    const response = await request<CartApiResponse<CartItem>>(
      '/cart',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.data,
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal menambahkan produk ke keranjang.',
      errors: response.errors,
      status: response.status,
    };
  },

  /**
   * Memperbarui kuantitas item dalam keranjang
   * PUT /api/cart/{id}
   */
  async updateQuantity(
    itemId: number,
    payload: UpdateCartItemPayload,
    token: string
  ): Promise<ApiResponse<CartItem>> {
    const response = await request<CartApiResponse<CartItem>>(
      `/cart/${itemId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data.data,
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal memperbarui jumlah item.',
      errors: response.errors,
      status: response.status,
    };
  },

  /**
   * Menghapus satu item dari keranjang
   * DELETE /api/cart/{id}
   */
  async deleteItem(itemId: number, token: string): Promise<ApiResponse<{ message: string }>> {
    const response = await request<CartApiResponse<{ message: string }>>(
      `/cart/${itemId}`,
      {
        method: 'DELETE',
      },
      token
    );

    if (response.success) {
      return {
        success: true,
        data: response.data?.data || { message: 'Item berhasil dihapus.' },
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal menghapus item dari keranjang.',
      status: response.status,
    };
  },

  /**
   * Menghapus file desain custom (dan gambar di Cloudinary) setelah item keranjang dihapus.
   * DELETE /api/design-files/{id}
   */
  async deleteDesignFile(designFileId: number, token: string): Promise<ApiResponse<{ message: string }>> {
    const response = await request<CartApiResponse<{ message: string }>>(
      `/design-files/${designFileId}`,
      {
        method: 'DELETE',
      },
      token
    );

    if (response.success) {
      return {
        success: true,
        data: response.data?.data || { message: 'File desain berhasil dihapus.' },
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal menghapus file desain.',
      status: response.status,
    };
  },

  /**
   * Mengosongkan keranjang belanja
   * DELETE /api/cart
   */
  async clearCart(token: string): Promise<ApiResponse<{ message: string }>> {
    const response = await request<CartApiResponse<{ message: string }>>(
      '/cart',
      {
        method: 'DELETE',
      },
      token
    );

    if (response.success) {
      return {
        success: true,
        data: response.data?.data || { message: 'Keranjang berhasil dikosongkan.' },
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal mengosongkan keranjang.',
      status: response.status,
    };
  },
};

