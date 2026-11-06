import { ProductDetailData, ProductVariant, MaterialOption, DesignTemplate } from '../types';
import { productService } from '@/services/productService';
import { request, ApiResponse } from '@/services/apiClient';

export const DEFAULT_MATERIALS: MaterialOption[] = [
  {
    id: 'vinyl-glossy',
    name: 'Vinyl Glossy',
    description: 'Permukaan mengkilap, tahan air, warna sangat cerah dan kontras.',
    extraPrice: 0,
    badge: 'Terlaris',
  },
  {
    id: 'vinyl-matte',
    name: 'Vinyl Doff / Matte',
    description: 'Permukaan lembut anti-pantulan cahaya, sentuhan elegan dan premium.',
    extraPrice: 2000,
    badge: 'Premium',
  },
  {
    id: 'kraft-vintage',
    name: 'Kertas Kraft Cokelat',
    description: 'Nuansa vintage natural ramah lingkungan, cocok untuk packaging toples & box kue.',
    extraPrice: 0,
  },
  {
    id: 'hologram-rainbow',
    name: 'Hologram Rainbow',
    description: 'Efek pantulan spektrum pelangi mewah untuk segel keamanan & branding unik.',
    extraPrice: 5000,
    badge: 'Eksklusif',
  },
];

export const DEFAULT_TEMPLATES: DesignTemplate[] = [
  {
    id: 1,
    name: 'Logo Lingkaran Minimalis',
    image_url: '/images/templates/logo-circle.webp',
    description: 'Template stiker bulat serbaguna dengan ruang teks melengkung.',
  },
  {
    id: 2,
    name: 'Label Kemasan Homemade',
    image_url: '/images/templates/homemade-label.webp',
    description: 'Cocok untuk produk makanan, minuman dingin, dan bakery UMKM.',
  },
  {
    id: 3,
    name: 'Thank You Badge',
    image_url: '/images/templates/thank-you.webp',
    description: 'Stiker segel ucapan terima kasih untuk paket pengiriman olshop.',
  },
];

export const DEFAULT_VARIANTS: ProductVariant[] = [
  {
    id: 1,
    size_label: '3 x 3 cm',
    width_mm: 30,
    height_mm: 30,
    weight_gram: 1,
    price: 15000,
    stock: 250,
    is_active: true,
  },
  {
    id: 2,
    size_label: '4 x 4 cm',
    width_mm: 40,
    height_mm: 40,
    weight_gram: 2,
    price: 20000,
    stock: 180,
    is_active: true,
  },
  {
    id: 3,
    size_label: '5 x 5 cm',
    width_mm: 50,
    height_mm: 50,
    weight_gram: 3,
    price: 25000,
    stock: 120,
    is_active: true,
  },
  {
    id: 4,
    size_label: '6 x 6 cm',
    width_mm: 60,
    height_mm: 60,
    weight_gram: 4,
    price: 32000,
    stock: 80,
    is_active: true,
  },
  {
    id: 5,
    size_label: 'A3+ Sheet Pack',
    width_mm: 320,
    height_mm: 480,
    weight_gram: 25,
    price: 65000,
    stock: 45,
    is_active: true,
  },
];

interface BackendProductDetail {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  category?: { id: number; name: string; slug: string };
  price_min?: number;
  price_max?: number;
  total_stock?: number;
  is_in_stock?: boolean;
  variants?: ProductVariant[];
  design_types?: ('custom' | 'template')[];
  design_templates?: DesignTemplate[];
}

export const productDetailService = {
  /**
   * Mengambil data detail produk lengkap: mencoba endpoint backend GET /api/products/:id,
   * jika offline akan memadukan mock dari productService dengan varian terstandarisasi.
   */
  async getProductDetail(id: string | number): Promise<ApiResponse<ProductDetailData>> {
    // 1. Coba panggil backend Laravel be-masga
    const backendRes = await request<BackendProductDetail>(`/products/${id}`, { method: 'GET' });

    if (backendRes.success && backendRes.data) {
      const bData = backendRes.data;
      const detail: ProductDetailData = {
        id: bData.id,
        name: bData.name,
        slug: bData.slug || `produk-${bData.id}`,
        description:
          bData.description ||
          'Stiker berkualitas cetak tinggi dengan ketahanan air dan lem yang kuat. Cocok untuk kebutuhan kemasan produk UMKM Anda.',
        category: bData.category?.name || 'Stiker Label',
        rating: 4.9,
        soldCount: 320,
        imageUrl: bData.image_url || '/images/products/astronaut.webp',
        price_min: bData.price_min || 15000,
        price_max: bData.price_max || 65000,
        total_stock: bData.total_stock || 500,
        is_in_stock: bData.is_in_stock ?? true,
        variants:
          Array.isArray(bData.variants) && bData.variants.length > 0
            ? bData.variants
            : DEFAULT_VARIANTS,
        materials: DEFAULT_MATERIALS,
        design_types: bData.design_types || ['custom', 'template'],
        design_templates:
          Array.isArray(bData.design_templates) && bData.design_templates.length > 0
            ? bData.design_templates
            : DEFAULT_TEMPLATES,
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

    // 2. Fallback mock terintegrasi dengan MOCK_PRODUCTS
    const basicRes = await productService.getProductById(id);
    const basic = basicRes.data;

    const basePrice = basic?.price || 25000;
    const variants: ProductVariant[] = DEFAULT_VARIANTS.map((v, i) => ({
      ...v,
      price: basePrice + i * 5000,
    }));

    const mockDetail: ProductDetailData = {
      id: basic?.id || id,
      name: basic?.name || 'Stiker Kustom Masga Printing',
      slug: basic?.slug || 'stiker-kustom',
      description:
        basic?.description ||
        'Stiker berkualitas cetak tinggi dengan ketahanan air dan lem yang kuat. Menggunakan mesin cetak indoor resolusi tinggi dengan akurasi warna tajam dan hasil potong rapi berstandar industri.',
      category: basic?.category || 'Stiker Label',
      rating: basic?.rating || 4.9,
      soldCount: basic?.soldCount || 320,
      imageUrl: basic?.imageUrl || '/images/products/astronaut.webp',
      price_min: variants[0].price,
      price_max: variants[variants.length - 1].price,
      total_stock: variants.reduce((sum, v) => sum + v.stock, 0),
      is_in_stock: true,
      variants,
      materials: DEFAULT_MATERIALS,
      design_types: ['custom', 'template'],
      design_templates: DEFAULT_TEMPLATES,
      upload_config: {
        allowedFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf'],
        maxSizeBytes: 5 * 1024 * 1024,
        maxFileSizeLabel: '5 MB',
      },
    };

    return {
      success: true,
      data: mockDetail,
    };
  },
};
