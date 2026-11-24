import { request, type ApiResponse } from '@/services/apiClient';

interface Envelope<T> { status: string; data: T; message?: string }
export interface AutoCancelSettings { auto_cancel_hours: number; updated_at: string | null }

const token = () => typeof window === 'undefined' ? null : localStorage.getItem('masga_auth_token');
export const adminOrderSettingsService = {
  async get(): Promise<ApiResponse<AutoCancelSettings>> {
    const result = await request<Envelope<AutoCancelSettings>>('/admin/store-settings/auto-cancel', { cache: 'no-store' }, token());
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Pengaturan pembatalan otomatis gagal dimuat.' };
  },
  async update(hours: number): Promise<ApiResponse<AutoCancelSettings>> {
    const result = await request<Envelope<AutoCancelSettings>>('/admin/store-settings/auto-cancel', { method: 'PUT', body: JSON.stringify({ auto_cancel_hours: hours }) }, token());
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Pengaturan gagal disimpan.' };
  },
};
