export type ShippingCourier = 'jne' | 'pos' | 'anteraja' | 'sicepat' | 'jnt';

export type PaymentMethod = 'qris' | 'va';

export type PaymentBank = 'bca' | 'bni' | 'mandiri' | 'bri';

export interface CourierOption {
  code: ShippingCourier;
  name: string;
  logoText: string;
  badgeColor: string;
  services: {
    service: string;
    description: string;
  }[];
}

export interface CalculateShippingPayload {
  origin_city: string;
  origin_postal_code: string;
  destination_city: string;
  destination_postal_code: string;
  weight_gram: number;
  courier: ShippingCourier;
  service: string;
}

export interface ShippingCalculationResult {
  courier: ShippingCourier;
  service: string;
  origin_city: string;
  destination_city: string;
  destination_postal_code: string;
  weight_gram: number;
  estimated_cost: number;
  estimated_days: number;
  is_holiday: boolean;
  holiday_message?: string | null;
  note?: string | null;
  provider: 'rajaongkir' | 'fallback';
}

export interface StoreCheckoutPayload {
  address_id: number;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  postal_code: string;
  courier: ShippingCourier;
  service: string;
  note?: string | null;
  payment_method: PaymentMethod;
  payment_bank?: PaymentBank | null;
}

export interface CheckoutPaymentData {
  method: PaymentMethod;
  amount: number;
  status: string;
  gateway_ref?: string | null;
  snap_token?: string | null;
  redirect_url?: string | null;
  midtrans_order_id?: string | null;
  bank?: string | null;
  va_number?: string | null;
  qr_string?: string | null;
}

export interface CheckoutOrderResult {
  order_number: string;
  order_id: number;
  status: string;
  grand_total: number;
  expires_at: string;
  payment: CheckoutPaymentData;
}

