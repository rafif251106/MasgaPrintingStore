import { request, type ApiResponse } from '@/services/apiClient';

export interface DiscountRule {
  id: number;
  product_id: number;
  name: string;
  condition_type: 'min_order_amount' | 'min_quantity';
  condition_value: number;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  max_uses: number | null;
  used_count: number;
  priority: number;
  product?: { id: number; name: string } | null;
}

interface Envelope<T> { status: string; data: T; message?: string }

export const adminDiscountService = {
  async listAll(token: string): Promise<ApiResponse<DiscountRule[]>> {
    const result = await request<Envelope<DiscountRule[]>>('/admin/discount-rules', { cache: 'no-store' }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Aturan diskon gagal dimuat.' };
  },
  async listForProduct(productId: number, token: string): Promise<ApiResponse<DiscountRule[]>> {
    const result = await request<Envelope<DiscountRule[]>>(`/admin/products/${productId}/discount-rules`, { cache: 'no-store' }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Aturan diskon gagal dimuat.' };
  },
  async create(productId: number, payload: Partial<DiscountRule>, token: string): Promise<ApiResponse<DiscountRule>> {
    const result = await request<Envelope<DiscountRule>>(`/admin/products/${productId}/discount-rules`, { method: 'POST', body: JSON.stringify(payload) }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Aturan diskon gagal dibuat.' };
  },
  async toggle(id: number, token: string): Promise<ApiResponse<DiscountRule>> {
    const result = await request<Envelope<DiscountRule>>(`/admin/discount-rules/${id}/toggle-active`, { method: 'PATCH' }, token);
    return result.success && result.data ? { success: true, data: result.data.data } : { success: false, error: result.error || 'Status diskon gagal diperbarui.' };
  },
  async remove(id: number, token: string): Promise<ApiResponse<null>> {
    const result = await request<Envelope<null>>(`/admin/discount-rules/${id}`, { method: 'DELETE' }, token);
    return result.success ? { success: true, data: null } : { success: false, error: result.error || 'Aturan diskon gagal dihapus.' };
  },
};
