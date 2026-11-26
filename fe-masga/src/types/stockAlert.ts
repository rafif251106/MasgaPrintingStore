/**
 * Tipe data untuk Modul Peringatan Stok Menipis (PPL-17)
 * Menyesuaikan kontrak API backend be-masga: StockAlertController
 */

export interface StockAlertItem {
  id: number;
  variant_id: number;
  product_id: number;
  product_name: string;
  size_label: string;
  stock_at_alert: number;
  current_stock: number;
  threshold: number;
  is_read: boolean;
  created_at: string;
}

export interface StockAlertFilter {
  is_read?: boolean;
  q?: string;
  sort?: 'latest' | 'oldest';
  per_page?: number;
  page?: number;
}

export interface StockAlertPaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  from: number | null;
  to: number | null;
}

export interface StockAlertsResponse {
  status: 'success' | 'error';
  message: string;
  data: StockAlertItem[];
  meta?: StockAlertPaginationMeta;
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
}

export interface SingleStockAlertResponse {
  status: 'success' | 'error';
  message: string;
  data: StockAlertItem;
}

export interface UpdateStockPayload {
  stock: number;
}

