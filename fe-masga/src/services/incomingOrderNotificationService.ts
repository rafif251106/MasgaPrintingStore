import { request, type ApiResponse } from '@/services/apiClient';

export interface IncomingOrderNotification {
  id: number;
  user_id: number;
  order_id: number | null;
  type: 'new_order';
  channel: 'in_app';
  title: string;
  message: string;
  status: string;
  is_read: boolean;
  created_at: string | null;
  order?: {
    id: number;
    order_number: string;
    status: string;
    grand_total: number | string;
    user?: { id: number; name: string } | null;
  } | null;
}

interface ApiEnvelope<T> {
  status: string;
  message?: string;
  data: T;
}

interface PaginatedNotifications {
  data: IncomingOrderNotification[];
  current_page: number;
  last_page: number;
  total: number;
}

export const incomingOrderNotificationService = {
  async list(token: string): Promise<ApiResponse<IncomingOrderNotification[]>> {
    const response = await request<ApiEnvelope<PaginatedNotifications>>(
      '/admin/notifications/incoming-orders?per_page=5',
      { method: 'GET', cache: 'no-store' },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data.data, status: response.status };
    }

    return { success: false, error: response.error || 'Notifikasi pesanan masuk gagal dimuat.', status: response.status };
  },

  async unreadCount(token: string): Promise<ApiResponse<number>> {
    const response = await request<ApiEnvelope<{ unread_count: number }>>(
      '/admin/notifications/incoming-orders/unread-count',
      { method: 'GET', cache: 'no-store' },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data.unread_count, status: response.status };
    }

    return { success: false, error: response.error || 'Jumlah notifikasi gagal dimuat.', status: response.status };
  },

  async markAsRead(id: number, token: string): Promise<ApiResponse<IncomingOrderNotification>> {
    const response = await request<ApiEnvelope<IncomingOrderNotification>>(
      `/admin/notifications/incoming-orders/${id}/read`,
      { method: 'PATCH' },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return { success: false, error: response.error || 'Notifikasi gagal ditandai telah dibaca.', status: response.status };
  },

  async markAllAsRead(token: string): Promise<ApiResponse<{ updated_count: number }>> {
    const response = await request<ApiEnvelope<{ updated_count: number }>>(
      '/admin/notifications/incoming-orders/read-all',
      { method: 'PATCH' },
      token
    );

    if (response.success && response.data) {
      return { success: true, data: response.data.data, status: response.status };
    }

    return { success: false, error: response.error || 'Notifikasi gagal ditandai telah dibaca.', status: response.status };
  },
};
