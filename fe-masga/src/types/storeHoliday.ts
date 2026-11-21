export interface StoreHolidayStatus {
    is_holiday: boolean;
    is_open: boolean;
    can_checkout: boolean;
    holiday_message: string | null;
    holiday_start: string | null;
    holiday_end: string | null;
    notice?: string | null;
    effective_message?: string | null;
    active_orders_summary?: Record<string, unknown>;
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