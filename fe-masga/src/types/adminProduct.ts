/**
 * Tipe data untuk Modul Kelola Produk Admin (PPL-06)
 * Menyesuaikan kontrak API be-masga: AdminProductController & AdminProductPresenter
 */

export interface AdminProductVariant {
  id?: number;
  product_id?: number;
  size_label: string;
  option1_name?: string | null;
  option1_value?: string | null;
  option2_name?: string | null;
  option2_value?: string | null;
  width_mm: number;
  height_mm: number;
  weight_gram: number;
  price: number;
  cost_price: number;
  margin?: number;
  stock: number;
  is_active: boolean;
  is_low_stock?: boolean;
}

export interface AdminDesignTemplate {
  id?: number;
  product_id?: number;
  name: string;
  image_url: string;
  is_active: boolean;
}

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  is_active?: boolean;
}

export interface AdminProductSummary {
  id: number;
  category_id: number;
  category: {
    id: number;
    name: string;
    slug: string;
  } | null;
  name: string;
  description: string | null;
  image_url: string | null;
  gallery_images?: string[];
  low_stock_threshold: number;
  is_active: boolean;
  allow_custom_design?: boolean;
  price_min: number | null;
  price_max: number | null;
  total_stock: number;
  variants_count: number;
  active_variants_count: number;
  has_low_stock: boolean;
  variants: AdminProductVariant[];
  design_templates?: AdminDesignTemplate[];
  created_at?: string;
  updated_at?: string;
}

export interface AdminProductDetail extends AdminProductSummary {
  design_templates: AdminDesignTemplate[];
  discount_rules?: Array<{
    id: number;
    name: string;
    condition_type: string;
    condition_value: number;
    discount_type: string;
    discount_value: number;
    is_active: boolean;
  }>;
}

export interface AdminProductStats {
  total_products: number;
  active_products: number;
  inactive_products: number;
  low_stock_products: number;
  total_categories: number;
  total_variants: number;
  total_stock: number;
}

export interface AdminProductsResponse {
  status: 'success' | 'error';
  message: string;
  data: AdminProductSummary[];
  meta?: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
    from: number | null;
    to: number | null;
  };
}

export interface AdminProductDetailResponse {
  status: 'success' | 'error';
  message: string;
  data: AdminProductDetail;
}

export interface AdminProductStatsResponse {
  status: 'success' | 'error';
  message: string;
  data: AdminProductStats;
}

export interface AdminCategoriesResponse {
  status: 'success' | 'error';
  message: string;
  data: AdminCategory[];
}

export interface CreateProductPayload {
  category_id: number;
  name: string;
  description?: string;
  image_url?: string;
  gallery_images?: string[];
  low_stock_threshold?: number;
  is_active?: boolean;
  allow_custom_design?: boolean;
  variants: Array<{
    id?: number;
    size_label: string;
    width_mm: number;
    height_mm: number;
    weight_gram: number;
    price: number;
    cost_price: number;
    stock: number;
    is_active?: boolean;
  }>;
  design_templates?: Array<{
    id?: number;
    name: string;
    image_url?: string;
    is_active?: boolean;
  }>;
}

export type UpdateProductPayload = Partial<CreateProductPayload>;

