/**
 * Types untuk halaman pembayaran (PPL-09-03)
 * Extends dari checkout.ts untuk data order detail
 */

export type OrderStatus =
  | 'belum_bayar'
  | 'menunggu_verifikasi'
  | 'paid'
  | 'diproses'
  | 'dikirim'
  | 'selesai'
  | 'batal';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface OrderVariant {
  id: number;
  size_label: string;
  price: number;
  product?: {
    name: string;
    image_url?: string | null;
  };
}

export interface OrderItem {
  id: number;
  variant_id: number;
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  subtotal: number;
  design_type?: string | null;
  variant?: OrderVariant | null;
}

export interface OrderShipment {
  id: number;
  order_id: number;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  postal_code: string;
  courier: string;
  service: string;
  total_weight_gram: number;
  tracking_number?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
}

export interface OrderPayment {
  id: number;
  order_id: number;
  method: 'qris' | 'va';
  amount: number;
  status: PaymentStatus;
  gateway_ref?: string | null;
  snap_token?: string | null;
  redirect_url?: string | null;
  client_key?: string | null;
  is_sandbox?: boolean;
  midtrans_order_id?: string | null;
  bank?: string | null;
  va_number?: string | null;
  qr_string?: string | null;
  expires_at?: string | null;
  paid_at?: string | null;
  payment_type?: string | null;
  transaction_id?: string | null;
  transaction_status?: string | null;
}

export interface OrderDetail {
  id: number;
  order_number: string;
  user_id: number;
  status: OrderStatus;
  note?: string | null;
  subtotal: number;
  discount_total: number;
  shipping_cost: number;
  grand_total: number;
  expires_at?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  shipment?: OrderShipment | null;
  payment?: OrderPayment | null;
}

/** Response dari GET /api/payment/status/{orderNumber} */
export interface PaymentStatusResponse {
  order_number: string;
  order_status: OrderStatus;
  payment: {
    method: 'qris' | 'va';
    status: PaymentStatus;
    payment_type?: string | null;
    transaction_status?: string | null;
    transaction_id?: string | null;
    fraud_status?: string | null;
    va_number?: string | null;
    qr_string?: string | null;
    qr_image_url?: string | null;
    is_sandbox?: boolean;
    amount: number;
    expires_at?: string | null;
    paid_at?: string | null;
  } | null;
}

