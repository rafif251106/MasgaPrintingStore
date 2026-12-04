import { ProductDetailData, ProductVariant, DesignTemplate } from '../types';
import { request, ApiResponse, resolveApiAssetUrl } from '@/services/apiClient';

interface BackendProductDetail {
  status: string;
  data: {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  gallery_images?: string[];
  category?: { id: number; name: string; slug: string };
  price_min?: number;
  price_max?: number;
  total_stock?: number;
  quantity_sold?: number;
  is_in_stock?: boolean;
  variants?: ProductVariant[];
  design_types?: ('custom' | 'template')[];
  design_templates?: DesignTemplate[];
  };
}

export const productDetailService = {
  /**
   * Mengambil detail produk langsung dari API katalog.
   */
  async getProductDetail(id: string | number): Promise<ApiResponse<ProductDetailData>> {
    // 1. Coba panggil backend Laravel be-masga
    const backendRes = await request<BackendProductDetail>(`/products/${id}`, { method: 'GET' });

    if (backendRes.success && backendRes.data?.data) {
      const bData = backendRes.data.data;
      const detail: ProductDetailData = {
        id: bData.id,
        name: bData.name,
        slug: bData.slug || `produk-${bData.id}`,
        description:
          bData.description ||
          'Stiker berkualitas cetak tinggi dengan ketahanan air dan lem yang kuat. Cocok untuk kebutuhan kemasan produk UMKM Anda.',
        category: (bData.category?.name as 'Stiker Die Cut' | 'Stiker Label' | 'Stiker Vinyl' | 'Label Kemasan' | 'Stiker Hologram' | 'Stiker Transparan') || 'Stiker Label',
        soldCount: Number(bData.quantity_sold ?? 0),
        imageUrl: resolveApiAssetUrl(bData.image_url),
        galleryImages: Array.isArray(bData.gallery_images) && bData.gallery_images.length > 0
          ? bData.gallery_images.map((img: string) => resolveApiAssetUrl(img))
          : (bData.image_url ? [resolveApiAssetUrl(bData.image_url)] : []),
        price_min: bData.price_min ?? 0,
        price_max: bData.price_max ?? 0,
        total_stock: bData.total_stock ?? 0,
        is_in_stock: bData.is_in_stock ?? true,
        variants: bData.variants || [],
        design_types: bData.design_types || ['custom', 'template'],
        design_templates: bData.design_templates || [],
        upload_config: {
          allowedFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
          allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf'],
          maxSizeBytes: 5 * 1024 * 1024,
          maxFileSizeLabel: '5 MB',
        },
      };

      return {
        success: true,
        data: detail,
      };
    }

    return { success: false, error: backendRes.error || 'Produk tidak ditemukan.', status: backendRes.status };
  },
};
