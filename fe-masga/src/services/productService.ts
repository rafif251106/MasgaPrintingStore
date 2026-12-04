import { Product, ProductCategory, SortOption } from '@/types/product';
import { request, ApiResponse, resolveApiAssetUrl } from './apiClient';

interface BackendProduct {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  category: { id: number; name: string; slug: string } | null;
  price_min: number | null;
  total_stock: number;
  quantity_sold?: number;
  default_variant_id?: number | null;
  default_template_id?: number | null;
  variants?: Array<{ id: number; size_label?: string; price: number; stock: number; is_active: boolean }>;
  design_templates?: Array<{ id: number; name: string; image_url: string }>;
}

interface BackendProductList {
  status: string;
  data: BackendProduct[];
  meta?: { last_page: number };
}

interface BackendCategory {
  id: number;
  name: string;
  slug: string;
  products_count?: number;
}

interface BackendProductDetail {
  status: string;
  data: BackendProduct;
}

export interface GetProductsFilter {
  category?: ProductCategory;
  sort?: SortOption;
  search?: string;
}

function toProduct(item: BackendProduct): Product {
  const price = Number(item.price_min ?? 0);
  const firstActiveVariant = item.variants?.find((v) => v.is_active) ?? item.variants?.[0];
  const firstTemplate = item.design_templates?.[0];

  return {
    id: item.id,
    name: item.name,
    slug: item.category?.slug ? `${item.category.slug}-${item.id}` : `produk-${item.id}`,
    category: (item.category?.name || 'Lainnya') as ProductCategory,
    price,
    priceFormatted: `Rp ${price.toLocaleString('id-ID')}`,
    imageUrl: resolveApiAssetUrl(item.image_url),
    description: item.description || '',
    stock: Number(item.total_stock || 0),
    soldCount: Number(item.quantity_sold ?? 0),
    defaultVariantId: item.default_variant_id ?? firstActiveVariant?.id,
    defaultTemplateId: item.default_template_id ?? firstTemplate?.id,
  };
}

export const productService = {
  async getCategories(): Promise<ApiResponse<BackendCategory[]>> {
    const res = await request<{ status: string; data: BackendCategory[] }>('/categories', {
      method: 'GET',
    });
    if (!res.success || !res.data) {
      return {
        success: false,
        error: res.error || 'Gagal memuat daftar kategori.',
        status: res.status,
      };
    }
    return { success: true, data: res.data.data };
  },

  async getProducts(filter: GetProductsFilter = {}): Promise<ApiResponse<Product[]>> {
    const params = new URLSearchParams({ per_page: '50', sort: 'latest' });
    if (filter.search?.trim()) params.set('q', filter.search.trim());
    if (filter.sort === 'harga-terendah') params.set('sort', 'price_asc');
    if (filter.sort === 'harga-tertinggi') params.set('sort', 'price_desc');
    if (filter.sort === 'terbaru') params.set('sort', 'latest');

    const res = await request<BackendProductList>(`/products?${params}`, { method: 'GET' });
    if (!res.success || !res.data) {
      return { success: false, error: res.error || 'Gagal memuat katalog produk.', status: res.status };
    }

    let products = res.data.data.map(toProduct);
    if (filter.category && filter.category !== 'Semua') {
      const targetCategory = filter.category.trim().toLowerCase();
      products = products.filter(
        (p) => p.category.trim().toLowerCase() === targetCategory
      );
    }
    if (filter.sort === 'terpopuler') products.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
    return { success: true, data: products };
  },

  async getProductById(id: string | number): Promise<ApiResponse<Product>> {
    const res = await request<BackendProductDetail>(`/products/${id}`, { method: 'GET' });
    if (!res.success || !res.data?.data) {
      return { success: false, error: res.error || 'Produk tidak ditemukan.', status: res.status };
    }
    return { success: true, data: toProduct(res.data.data) };
  },
};
