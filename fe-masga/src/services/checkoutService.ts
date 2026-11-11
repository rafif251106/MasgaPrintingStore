import { request, ApiResponse } from '@/services/apiClient';
import type {
  CalculateShippingPayload,
  ShippingCalculationResult,
  StoreCheckoutPayload,
  CheckoutOrderResult,
  CheckoutPaymentData,
} from '@/types/checkout';

interface ApiEnvelope<T> {
  status: string;
  message: string;
  data: T;
}

export const checkoutService = {
  /**
   * Menghitung estimasi ongkos kirim berdasarkan kota & berat paket
   * POST /api/checkout/shipping-cost
   */
  async calculateShippingCost(
    payload: CalculateShippingPayload,
    token?: string | null
  ): Promise<ApiResponse<ShippingCalculationResult>> {
    const res = await request<ApiEnvelope<ShippingCalculationResult>>(
      '/checkout/shipping-cost',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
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
      error: res.error || 'Gagal menghitung tarif ongkos kirim.',
      errors: res.errors,
      status: res.status,
    };
  },

  /**
   * Membuat pesanan baru dari keranjang belanja
   * POST /api/checkout
   */
  async createOrder(
    payload: StoreCheckoutPayload,
    token?: string | null
  ): Promise<ApiResponse<CheckoutOrderResult>> {
    const res = await request<ApiEnvelope<CheckoutOrderResult>>(
      '/checkout',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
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
      error: res.error || 'Gagal memproses pembuatan pesanan.',
      errors: res.errors,
      status: res.status,
    };
  },

  /**
   * Mengambil detail satu pesanan berdasarkan ID
   * GET /api/checkout/{id}
   */
  async getOrder(
    orderId: number,
    token?: string | null
  ): Promise<ApiResponse<CheckoutOrderResult>> {
    const res = await request<ApiEnvelope<CheckoutOrderResult>>(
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
      error: res.error || 'Gagal mengambil informasi pesanan.',
      status: res.status,
    };
  },

  /**
   * Memperbarui instruksi/catatan pesanan (PPL-08A)
   * POST /api/checkout/{id}/note
   */
  async updateOrderNote(
    orderId: number,
    note: string,
    token?: string | null
  ): Promise<ApiResponse<{ order_id: number; note: string }>> {
    const res = await request<ApiEnvelope<{ order_id: number; note: string }>>(
      `/checkout/${orderId}/note`,
      {
        method: 'POST',
        body: JSON.stringify({ note }),
      },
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
      error: res.error || 'Gagal memperbarui catatan pesanan.',
      status: res.status,
    };
  },

  /**
   * Mengambil detail status pembayaran Midtrans/VA
   * GET /api/checkout/{id}/payment
   */
  async getPayment(
    orderId: number,
    token?: string | null
  ): Promise<ApiResponse<CheckoutPaymentData>> {
    const res = await request<ApiEnvelope<CheckoutPaymentData>>(
      `/checkout/${orderId}/payment`,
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
      error: res.error || 'Gagal mengambil informasi pembayaran.',
      status: res.status,
    };
  },
};

