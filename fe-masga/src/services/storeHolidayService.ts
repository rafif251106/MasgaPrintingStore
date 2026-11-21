
import { request, ApiResponse } from './apiClient';
import {
  StoreHolidayStatus,
  StoreHolidayResponse,
  UpdateStoreHolidayPayload,
} from '@/types/storeHoliday';

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('masga_auth_token');
}

function failed<T>(error: string, status?: number): ApiResponse<T> {
  return { success: false, error, status };
}

export const storeHolidayService = {
  async getAdminSettings(): Promise<ApiResponse<StoreHolidayStatus>> {
    const res = await request<StoreHolidayResponse>(
      '/admin/store-settings/holiday',
      { method: 'GET' },
      getStoredToken()
    );

    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal memuat pengaturan toko libur.', res.status);
  },

  async updateSettings(
    payload: UpdateStoreHolidayPayload
  ): Promise<ApiResponse<StoreHolidayStatus>> {
    const res = await request<StoreHolidayResponse>(
      '/admin/store-settings/holiday',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      getStoredToken()
    );

    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal menyimpan pengaturan toko.', res.status);
  },

  async getPublicStatus(): Promise<ApiResponse<StoreHolidayStatus>> {
    const res = await request<StoreHolidayResponse>(
      '/store/status',
      { method: 'GET' }
    );

    return res.success && res.data?.data
      ? { success: true, data: res.data.data }
      : failed(res.error || 'Gagal memuat status toko.', res.status);
  },
};
