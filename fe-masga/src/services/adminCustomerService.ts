import { request, type ApiResponse } from '@/services/apiClient';
import type {
  AdminCustomerDetailData,
  AdminCustomerSummary,
  PaginatedResponse,
} from '@/types/adminCustomer';

interface Envelope<T> {
  status: string;
  message?: string;
  data: T;
}

export const adminCustomerService = {
  async list(
    params: { search?: string; page?: number; per_page?: number },
    token: string
  ): Promise<ApiResponse<PaginatedResponse<AdminCustomerSummary>>> {
    const query = new URLSearchParams();
    if (params.search && params.search.trim()) {
      query.set('search', params.search.trim());
    }
    if (params.page) {
      query.set('page', String(params.page));
    }
    if (params.per_page) {
      query.set('per_page', String(params.per_page));
    }
    const qs = query.toString();
    const result = await request<Envelope<PaginatedResponse<AdminCustomerSummary>>>(
      `/admin/customers${qs ? `?${qs}` : ''}`,
      { cache: 'no-store' },
      token
    );
    return result.success && result.data
      ? { success: true, data: result.data.data }
      : { success: false, error: result.error || 'Daftar pelanggan gagal dimuat.' };
  },

  async detail(
    customerId: number,
    params: { page?: number; per_page?: number },
    token: string
  ): Promise<ApiResponse<AdminCustomerDetailData>> {
    const query = new URLSearchParams();
    if (params.page) {
      query.set('page', String(params.page));
    }
    if (params.per_page) {
      query.set('per_page', String(params.per_page));
    }
    const qs = query.toString();
    const result = await request<Envelope<AdminCustomerDetailData>>(
      `/admin/customers/${customerId}${qs ? `?${qs}` : ''}`,
      { cache: 'no-store' },
      token
    );
    return result.success && result.data
      ? { success: true, data: result.data.data }
      : { success: false, error: result.error || 'Detail pelanggan gagal dimuat.' };
  },
};
