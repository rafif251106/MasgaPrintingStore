import { request, type ApiResponse } from './apiClient';

export type StoreConfiguration = {
  email_new_order_enabled: boolean;
  email_payment_enabled: boolean;
  email_status_enabled: boolean;
  email_cancellation_enabled: boolean;
  store_name: string;
  store_address: string | null;
  origin_city: string;
  origin_province: string;
  origin_postal_code: string;
  origin_latitude: string | null;
  origin_longitude: string | null;
  admin_notification_email: string | null;
  enabled_couriers: string[];
  enabled_payment_methods: string[];
  enabled_payment_banks: string[];
};

const token = () => typeof window === 'undefined' ? null : localStorage.getItem('masga_auth_token');

export const storeConfigurationService = {
  async get(): Promise<ApiResponse<StoreConfiguration>> {
    const response = await request<{ data: StoreConfiguration }>('/admin/store-settings/configuration', {}, token());
    return response.success && response.data?.data
      ? { success: true, data: response.data.data }
      : { success: false, error: response.error || 'Pengaturan toko gagal dimuat.' };
  },
  async update(data: StoreConfiguration): Promise<ApiResponse<StoreConfiguration>> {
    const response = await request<{ data: StoreConfiguration }>('/admin/store-settings/configuration', {
      method: 'PUT', body: JSON.stringify(data),
    }, token());
    return response.success && response.data?.data
      ? { success: true, data: response.data.data }
      : { success: false, error: response.error || 'Pengaturan toko gagal disimpan.' };
  },
};
