import { Product, ProductCategory, SortOption } from '@/types/product';
import { request, ApiResponse } from './apiClient';

/**
 * Data Mock Produk sesuai desain pada gambar mockup:
 * 1. Stiker Die Cut Astronaut - Rp 25.000
 * 2. Stiker Logo Custom - Rp 15.000
 * 3. Stiker Vinyl Premium - Rp 30.000
 * 4. Label Kemasan Kraft - Rp 12.000
 */
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Stiker Die Cut Astronaut',
    slug: 'stiker-die-cut-astronaut',
    category: 'Stiker Die Cut',
    price: 25000,
    priceFormatted: 'Rp 25.000',
    imageUrl: '/images/products/astronaut.webp',
    rating: 4.9,
    soldCount: 320,
    description: 'Stiker die cut presisi dengan bahan vinyl waterproof anti luntur dan tahan goresan.',
    stock: 500,
  },
  {
    id: 2,
    name: 'Stiker Logo Custom',
    slug: 'stiker-logo-custom',
    category: 'Stiker Label',
    price: 15000,
    priceFormatted: 'Rp 15.000',
    imageUrl: '/images/products/logo-custom.webp',
    rating: 4.8,
    soldCount: 840,
    description: 'Cetak logo brand atau bisnis UMKM Anda dalam bentuk stiker bulat atau persegi kiss-cut.',
    stock: 1200,
  },
  {
    id: 3,
    name: 'Stiker Vinyl Premium',
    slug: 'stiker-vinyl-premium',
    category: 'Stiker Vinyl',
    price: 30000,
    priceFormatted: 'Rp 30.000',
    imageUrl: '/images/products/vinyl-premium.webp',
    rating: 5.0,
    soldCount: 450,
    description: 'Bahan vinyl tebal dengan laminasi glossy/doff pilihan, tahan panas dan tahan air dingin.',
    stock: 650,
  },
  {
    id: 4,
    name: 'Label Kemasan Kraft',
    slug: 'label-kemasan-kraft',
    category: 'Label Kemasan',
    price: 12000,
    priceFormatted: 'Rp 12.000',
    imageUrl: '/images/products/kraft.webp',
    rating: 4.7,
    soldCount: 620,
    description: 'Stiker kertas kraft cokelat bergaya vintage natural untuk toples, box kue, dan packaging UMKM.',
    stock: 800,
  },
  {
    id: 5,
    name: 'Stiker Hologram Pelangi',
    slug: 'stiker-hologram-pelangi',
    category: 'Stiker Die Cut',
    price: 28000,
    priceFormatted: 'Rp 28.000',
    imageUrl: '/images/products/hologram.webp',
    rating: 4.9,
    soldCount: 210,
    description: 'Stiker hologram dengan efek pantulan cahaya spektrum pelangi mewah untuk keamanan & branding.',
    stock: 350,
  },
  {
    id: 6,
    name: 'Stiker Transparan Bening',
    slug: 'stiker-transparan-bening',
    category: 'Stiker Label',
    price: 18000,
    priceFormatted: 'Rp 18.000',
    imageUrl: '/images/products/transparan.webp',
    rating: 4.8,
    soldCount: 390,
    description: 'Stiker tembus pandang cocok untuk botol minuman kopi, jus, dan wadah kosmetik bening.',
    stock: 700,
  },
];

export interface GetProductsFilter {
  category?: ProductCategory;
  sort?: SortOption;
  search?: string;
}

export const productService = {
  /**
   * PPL-04-04: Ambil daftar katalog produk
   * // TODO: Menunggu endpoint backend GET /api/products (PPL-04-02).
   * Fungsi ini akan mencoba memanggil backend terlebih dahulu.
   * Jika endpoint belum tersedia di backend (404/500/koneksi gagal),
   * frontend akan otomatis menggunakan data mock terstandar.
   */
  async getProducts(filter: GetProductsFilter = {}): Promise<ApiResponse<Product[]>> {
    const query = new URLSearchParams();
    if (filter.category && filter.category !== 'Semua') query.set('category', filter.category);
    if (filter.sort) query.set('sort', filter.sort);
    if (filter.search) query.set('q', filter.search);

    const endpoint = `/products${query.toString() ? `?${query.toString()}` : ''}`;
    const res = await request<Product[]>(endpoint, { method: 'GET' });

    // Jika backend berhasil merespon data produk
    if (res.success && Array.isArray(res.data) && res.data.length > 0) {
      return res;
    }

    // Fallback Mock Data di frontend untuk tamu & pengujian
    let filtered = [...MOCK_PRODUCTS];

    if (filter.category && filter.category !== 'Semua') {
      if (filter.category === 'Lainnya') {
        filtered = filtered.filter(
          (p) => !['Stiker Die Cut', 'Stiker Label', 'Stiker Vinyl', 'Label Kemasan'].includes(p.category)
        );
      } else {
        filtered = filtered.filter((p) => p.category === filter.category);
      }
    }

    if (filter.search && filter.search.trim()) {
      const keyword = filter.search.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword) ||
          p.description?.toLowerCase().includes(keyword)
      );
    }

    if (filter.sort) {
      switch (filter.sort) {
        case 'terpopuler':
          filtered.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
          break;
        case 'terbaru':
          filtered.sort((a, b) => Number(b.id) - Number(a.id));
          break;
        case 'harga-terendah':
          filtered.sort((a, b) => a.price - b.price);
          break;
        case 'harga-tertinggi':
          filtered.sort((a, b) => b.price - a.price);
          break;
      }
    }

    // Simulasi delay jaringan kecil (150ms) agar terasa natural
    await new Promise((r) => setTimeout(r, 150));

    return {
      success: true,
      data: filtered,
    };
  },

  /**
   * Ambil detail 1 produk berdasarkan ID
   * // TODO: Menunggu endpoint backend GET /api/products/:id
   */
  async getProductById(id: string | number): Promise<ApiResponse<Product>> {
    const res = await request<Product>(`/products/${id}`, { method: 'GET' });
    if (res.success && res.data) {
      return res;
    }

    const found = MOCK_PRODUCTS.find((p) => String(p.id) === String(id));
    if (found) {
      return { success: true, data: found };
    }

    return { success: false, error: 'Produk tidak ditemukan.' };
  },
};

