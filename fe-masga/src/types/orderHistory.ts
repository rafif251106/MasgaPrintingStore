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
  discount_amount?: number | string;
  subtotal: number | string;
  design_file?: {
    id: number;
    original_name: string;
    file_path: string;
    file_type: string;
    file_size_kb?: number;
  } | null;
  design_template?: {
    id: number;
    name: string;
    image_url?: string | null;
  } | null;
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

export interface OrderHistoryPayment {
  id?: number;
  method?: string;
  status?: string;
  bank?: string | null;
  va_number?: string | null;
  qr_string?: string | null;
  snap_token?: string | null;
  redirect_url?: string | null;
  amount?: number | string;
}

export interface OrderHistoryOrder {
  id: number;
  order_number: string;
  status: OrderStatus;
  is_processed?: boolean;
  note?: string | null;
  subtotal: number | string;
  discount_total: number | string;
  shipping_cost: number | string;
  grand_total: number | string;
  created_at: string;
  expires_at?: string | null;
  paid_at?: string | null;
  shipped_at?: string | null;
  completed_at?: string | null;
  cancelled_at?: string | null;
  cancelled_by?: string | null;
  cancellation_reason?: string | null;
  items: OrderHistoryItem[];
  shipment?: OrderHistoryShipment | null;
  payment?: OrderHistoryPayment | null;
  status_logs?: OrderStatusLog[];
  statusLogs?: OrderStatusLog[];
  user?: { id: number; name: string; email: string };
}

export interface OrderHistoryPage {
  data: OrderHistoryOrder[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}
