import { request, ApiResponse } from './apiClient';
import {
  StockAlertItem,
  StockAlertFilter,
  StockAlertsResponse,
  SingleStockAlertResponse,
} from '@/types/stockAlert';

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('masga_auth_token');
}

function failed<T>(error: string, status?: number): ApiResponse<T> {
  return { success: false, error, status };
}

export const stockAlertService = {
  /**
   * Mengambil daftar peringatan stok menipis dengan opsi filter
   * GET /api/admin/stock-alerts
   */
  async getStockAlerts(
    filters?: StockAlertFilter,
    tokenOverride?: string | null
  ): Promise<ApiResponse<{ items: StockAlertItem[]; meta?: StockAlertsResponse['meta'] }>> {
    const params = new URLSearchParams();
    if (filters?.is_read !== undefined) {
      params.set('is_read', filters.is_read ? '1' : '0');
    }
    if (filters?.q) {
      params.set('q', filters.q);
    }
    if (filters?.sort) {
      params.set('sort', filters.sort);
    }
    if (filters?.per_page) {
      params.set('per_page', String(filters.per_page));
    }
    if (filters?.page) {
      params.set('page', String(filters.page));
    }

    const token = tokenOverride ?? getStoredToken();
    const queryStr = params.toString() ? `?${params.toString()}` : '';

    const res = await request<StockAlertsResponse>(
      `/admin/stock-alerts${queryStr}`,
      { method: 'GET' },
      token
    );

    if (res.success && res.data?.data) {
      return {
        success: true,
        data: {
          items: res.data.data,
          meta: res.data.meta,
        },
        status: res.status,
      };
    }

    return failed(res.error || 'Gagal memuat daftar peringatan stok.', res.status);
  },

  /**
   * Menandai satu notifikasi peringatan stok sebagai telah dibaca
   * PATCH /api/admin/stock-alerts/{id}/read
   */
  async markRead(
    id: number,
    tokenOverride?: string | null
  ): Promise<ApiResponse<StockAlertItem>> {
    const token = tokenOverride ?? getStoredToken();
    const res = await request<SingleStockAlertResponse>(
      `/admin/stock-alerts/${id}/read`,
      { method: 'PATCH' },
      token
    );

    if (res.success && res.data?.data) {
      return {
        success: true,
        data: res.data.data,
        status: res.status,
      };
    }

    return failed(res.error || 'Gagal menandai peringatan stok sebagai telah dibaca.', res.status);
  },

  /**
   * Menandai semua notifikasi peringatan stok belum dibaca sebagai telah dibaca
   * PATCH /api/admin/stock-alerts/read-all
   */
  async markAllRead(tokenOverride?: string | null): Promise<ApiResponse<null>> {
    const token = tokenOverride ?? getStoredToken();
    const res = await request<{ status: string; message: string }>(
      '/admin/stock-alerts/read-all',
      { method: 'PATCH' },
      token
    );

    if (res.success) {
      return { success: true, data: null, status: res.status };
    }

    return failed(res.error || 'Gagal menandai seluruh peringatan stok.', res.status);
  },

  /**
   * Memperbarui stok varian langsung dari peringatan stok (Restok Cepat)
   * PATCH /api/admin/products/{id}/variants/{variantId}/stock
   */
  async updateVariantStock(
    productId: number,
    variantId: number,
    newStock: number,
    tokenOverride?: string | null
  ): Promise<ApiResponse<{ stock: number; is_low_stock: boolean }>> {
    const token = tokenOverride ?? getStoredToken();
    const res = await request<{
      status: string;
      message: string;
      data: { stock: number; is_low_stock: boolean };
    }>(
      `/admin/products/${productId}/variants/${variantId}/stock`,
      {
        method: 'PATCH',
        body: JSON.stringify({ stock: newStock }),
      },
      token
    );

    if (res.success && res.data?.data) {
      return {
        success: true,
        data: res.data.data,
        status: res.status,
      };
    }

    return failed(res.error || 'Gagal memperbarui jumlah stok varian.', res.status);
  },
};

