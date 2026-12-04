import type { OrderHistoryOrder } from '@/types/orderHistory';

export interface AdminCustomerSummary {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  created_at: string | null;
  orders_count: number;
  total_spent: number | string | null;
  orders_max_created_at: string | null;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface AdminCustomerDetailData {
  customer: AdminCustomerSummary;
  orders: PaginatedResponse<OrderHistoryOrder>;
}
