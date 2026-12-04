import { request, ApiResponse } from '@/services/apiClient';
import type { OrderDetail, PaymentStatusResponse } from '@/types/payment';

interface ApiEnvelope<T> {
  status: string;
  message: string;
  data: T;
}

export const paymentService = {
  /**
   * Mengambil detail pesanan lengkap beserta item, shipment, dan pembayaran
   * GET /api/checkout/{id}
   */
  async getOrderDetail(
    orderId: number,
    token?: string | null
  ): Promise<ApiResponse<OrderDetail>> {
    const res = await request<ApiEnvelope<OrderDetail>>(
      `/checkout/${orderId}`,
      { method: 'GET' },
      token
    );

    if (res.success && res.data) {
      return {
        success: true,
        data: res.data.data,
        status: res.status,
      };
    }

    return {
      success: false,
      error: res.error || 'Gagal mengambil detail pesanan.',
      status: res.status,
    };
  },

  /**
   * Cek status pembayaran dari Midtrans (public endpoint, tidak butuh token)
   * GET /api/payment/status/{orderNumber}
   */
  async checkPaymentStatus(
    orderNumber: string
  ): Promise<ApiResponse<PaymentStatusResponse>> {
    const res = await request<ApiEnvelope<PaymentStatusResponse>>(
      `/payment/status/${orderNumber}`,
      { method: 'GET' }
    );

    if (res.success && res.data) {
      return {
        success: true,
        data: res.data.data,
        status: res.status,
      };
    }

    return {
      success: false,
      error: res.error || 'Gagal mengecek status pembayaran.',
      status: res.status,
    };
  },
};

