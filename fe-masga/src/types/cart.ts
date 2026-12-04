export interface CartItemProduct {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
}

export interface CartItemVariant {
  id: number;
  product_id: number;
  size_label: string;
  width_mm: number;
  height_mm: number;
  weight_gram: number;
  price: number | string;
  cost_price?: number | string;
  stock: number;
  is_active: boolean;
  product?: CartItemProduct;
}

export interface CartItemDesignTemplate {
  id: number;
  product_id?: number;
  name: string;
  image_url: string;
  is_active?: boolean;
}

export interface CartItemDesignFile {
  id: number;
  user_id?: number;
  original_name: string;
  file_path: string;
  file_type?: string;
  file_size_kb?: number;
  uploaded_at?: string;
}

export interface CartItemPricing {
  has_discount: boolean;
  original_unit_price: number;
  discounted_unit_price: number;
  original_subtotal: number;
  discount_amount: number;
  final_subtotal: number;
  discount_percentage: number;
  applied_rule?: {
    id?: number;
    name?: string;
  } | null;
}

export interface CartItem {
  id: number;
  cart_id?: number;
  variant_id: number;
  design_type: 'template' | 'custom';
  design_template_id?: number | null;
  design_file_id?: number | null;
  quantity: number;
  variant?: CartItemVariant;
  design_template?: CartItemDesignTemplate | null;
  design_file?: CartItemDesignFile | null;
  pricing?: CartItemPricing;
  // Fallbacks for display
  product_name?: string;
  product_image?: string;
  unit_price?: number;
}

export interface AddToCartPayload {
  product_id?: number;
  variant_id?: number;
  design_type?: 'template' | 'custom';
  design_template_id?: number | null;
  design_file_id?: number | null;
  quantity?: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
}

export interface CartSummary {
  subtotal: number;
  discount_total: number;
  grand_total: number;
  has_discount: boolean;
}

