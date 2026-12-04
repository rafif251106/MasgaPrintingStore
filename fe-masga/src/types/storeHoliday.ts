export interface ActiveOrdersSummary {
  total_active: number;
  unpaid: number;
  needs_processing: number;
  packaging: number;
  shipping: number;
}

export interface StoreHolidayStatus {
    is_holiday: boolean;
    is_open: boolean;
    can_checkout: boolean;
    holiday_message: string | null;
    holiday_start: string | null;
    holiday_end: string | null;
    notice?: string | null;
    effective_message?: string | null;
    active_orders_summary?: ActiveOrdersSummary;
  }
  
  export interface StoreHolidayResponse {
    status: string;
    message?: string;
    data: StoreHolidayStatus;
  }
  
  export interface UpdateStoreHolidayPayload {
    is_holiday: boolean;
    holiday_message: string | null;
    holiday_start: string | null;
    holiday_end: string | null;
  }