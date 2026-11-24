import { request, type ApiResponse } from '@/services/apiClient';

export interface AdminEmailLog {
  id: number;
  user?: { id: number; name: string; email: string } | null;
  order?: { id: number; order_number: string; status: string } | null;
  type: string;
  channel: 'email';
  title: string;
  message: string;
  status: 'sent' | 'pending' | 'failed' | string;
  created_at: string | null;
}

interface Paginated<T> { data: T[]; current_page: number; last_page: number; total: number }
interface Envelope<T> { status: string; data: T; message?: string }

export const adminEmailService = {
  async list(token: string): Promise<ApiResponse<Paginated<AdminEmailLog>>> {
    const result = await request<Envelope<Paginated<AdminEmailLog>>>('/admin/notifications?channel=email&per_page=50', { cache: 'no-store' }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Riwayat email gagal dimuat.' };
  },
  async resend(id: number, token: string): Promise<ApiResponse<AdminEmailLog>> {
    const result = await request<Envelope<AdminEmailLog>>(`/admin/notifications/${id}/resend`, { method: 'POST' }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Email gagal dimasukkan ke antrean.' };
  },
  async send(orderId: number, subject: string, message: string, token: string): Promise<ApiResponse<AdminEmailLog>> {
    const result = await request<Envelope<AdminEmailLog>>(`/admin/orders/${orderId}/email`, {
      method: 'POST', body: JSON.stringify({ subject, message }),
    }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Email gagal masuk ke antrean.' };
  },
  async stats(token: string): Promise<ApiResponse<{ email: { total_emails: number; sent: number; pending: number; failed: number } }>> {
    const result = await request<Envelope<{ email: { total_emails: number; sent: number; pending: number; failed: number } }>>('/admin/notifications/stats', { cache: 'no-store' }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Ringkasan email gagal dimuat.' };
  },
};
