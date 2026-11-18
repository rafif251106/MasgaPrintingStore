import { request, type ApiResponse } from '@/services/apiClient';
import type { OrderHistoryOrder, OrderHistoryPage, OrderStatus } from '@/types/orderHistory';

interface ApiEnvelope<T> {
  status: string;
  message: string;
  data: T;
}

export interface AdminOrdersMeta {
  status_counts: Record<string, number>;
  active_status?: string;
}

export interface AdminOrdersResponse {
  orders: OrderHistoryPage;
  statusCounts: Record<string, number>;
}

interface AdminApiEnvelope {
  status: string;
  message: string;
  data: OrderHistoryPage;
  meta?: AdminOrdersMeta;
}

export interface OrderHistoryQuery {
  page?: number;
  per_page?: number;
  status?: OrderStatus;
  search?: string;
}

export const orderHistoryService = {
  async list(query: OrderHistoryQuery, token: string): Promise<ApiResponse<OrderHistoryPage>> {
    const params = new URLSearchParams();
    if (query.page) params.set('page', String(query.page));
    if (query.per_page) params.set('per_page', String(query.per_page));
    if (query.status) params.set('status', query.status);
    if (query.search?.trim()) params.set('search', query.search.trim());

    const suffix = params.size ? `?${params.toString()}` : '';
    const response = await request<ApiEnvelope<OrderHistoryPage>>(
      `/orders${suffix}`,
      { method: 'GET', cache: 'no-store' },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return {
      success: false,
      error: response.error || 'Gagal mengambil riwayat pesanan.',
      status: response.status,
    };
  },

  async listAdmin(query: OrderHistoryQuery, token: string): Promise<ApiResponse<OrderHistoryPage>> {
    const params = new URLSearchParams();
    if (query.page) params.set('page', String(query.page));
    if (query.per_page) params.set('per_page', String(query.per_page));
    if (query.status) params.set('status', query.status);
    if (query.search?.trim()) params.set('search', query.search.trim());

    const suffix = params.size ? `?${params.toString()}` : '';
    const response = await request<ApiEnvelope<OrderHistoryPage>>(
      `/admin/orders${suffix}`,
      { method: 'GET', cache: 'no-store' },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return {
      success: false,
      error: response.error || 'Gagal mengambil daftar pesanan.',
      status: response.status,
    };
  },

  async listAdminWithCounts(
    query: OrderHistoryQuery,
    token: string
  ): Promise<ApiResponse<AdminOrdersResponse>> {
    const params = new URLSearchParams();
    if (query.page) params.set('page', String(query.page));
    if (query.per_page) params.set('per_page', String(query.per_page));
    if (query.status) params.set('status', query.status);
    if (query.search?.trim()) params.set('search', query.search.trim());

    const suffix = params.size ? `?${params.toString()}` : '';
    const response = await request<AdminApiEnvelope>(
      `/admin/orders${suffix}`,
      { method: 'GET', cache: 'no-store' },
      token
    );

    if (response.success && response.data) {
      return {
        success: true,
        data: {
          orders: response.data.data,
          statusCounts: response.data.meta?.status_counts ?? {},
        },
        status: response.status,
      };
    }

    return {
      success: false,
      error: response.error || 'Gagal mengambil daftar pesanan.',
      status: response.status,
    };
  },

  async updateAdminStatus(
    orderId: number,
    status: 'dikemas' | 'dikirim' | 'selesai',
    token: string,
    note?: string
  ): Promise<ApiResponse<OrderHistoryOrder>> {
    const response = await request<ApiEnvelope<OrderHistoryOrder>>(
      `/admin/orders/${orderId}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, note }),
      },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return {
      success: false,
      error: response.error || 'Gagal memperbarui status pesanan.',
      status: response.status,
    };
  },

  async adminCancelOrder(
    orderId: number,
    token: string,
    reason: string
  ): Promise<ApiResponse<OrderHistoryOrder>> {
    const response = await request<ApiEnvelope<OrderHistoryOrder>>(
      `/admin/orders/${orderId}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return {
      success: false,
      error: response.error || 'Gagal membatalkan pesanan.',
      status: response.status,
    };
  },

  /**
   * Pembeli membatalkan pesanan (hanya bisa saat status 'belum_bayar')
   * POST /api/checkout/{id}/cancel
   */
  async cancelOrder(
    orderId: number,
    token: string,
    reason?: string
  ): Promise<ApiResponse<OrderHistoryOrder>> {
    const response = await request<ApiEnvelope<OrderHistoryOrder>>(
      `/checkout/${orderId}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({ reason }),
      },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return {
      success: false,
      error: response.error || 'Gagal membatalkan pesanan.',
      status: response.status,
    };
  },
};
