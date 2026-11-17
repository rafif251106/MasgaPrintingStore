export type OrderStatus =
  | 'belum_bayar'
  | 'menunggu_verifikasi'
  | 'paid'
  | 'dikemas'
  | 'dikirim'
  | 'selesai'
  | 'batal'
  | 'dibatalkan';

export interface OrderStatusLog {
  id: number;
  changed_by_type: 'pembeli' | 'penjual' | 'sistem';
  old_status: OrderStatus | null;
  new_status: OrderStatus;
  note: string | null;
  created_at: string | null;
}

export interface OrderHistoryItem {
  id: number;
  product_name: string;
  size_label: string;
  design_type: string;
  quantity: number;
  unit_price: number | string;
  subtotal: number | string;
}

export interface OrderHistoryShipment {
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  postal_code: string;
  courier: string;
  service: string;
  tracking_number?: string | null;
  tracking_url?: string | null;
}

export interface OrderHistoryOrder {
  id: number;
  order_number: string;
  status: OrderStatus;
  subtotal: number | string;
  discount_total: number | string;
  shipping_cost: number | string;
  grand_total: number | string;
  created_at: string;
  expires_at?: string | null;
  paid_at?: string | null;
  shipped_at?: string | null;
  completed_at?: string | null;
  items: OrderHistoryItem[];
  shipment?: OrderHistoryShipment | null;
  status_logs: OrderStatusLog[];
  user?: { id: number; name: string; email: string };
}

export interface OrderHistoryPage {
  data: OrderHistoryOrder[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
