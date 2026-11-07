import { Product, ProductCategory, SortOption } from '@/types/product';
import { request, ApiResponse } from './apiClient';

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
    name: 'Sticker Logo Custom',
    slug: 'stiker-logo-custom',
    category: 'Stiker Label',
    price: 15000,
    priceFormatted: 'Rp 15.000',
    imageUrl: '/images/products/logo-custom.webp',
    rating: 4.8,
    soldCount: 840,
    description: 'Cetak logo brand atau bisnis UMKM Anda dalam bentuk stiker bulat atau kiss-cut.',
    stock: 1200,
  },
  {
    id: 3,
    name: 'Sticker Vinyl Premium',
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
    description: 'Sticker kertas kraft cokelat bergaya vintage natural untuk toples, box kue, dan packaging UMKM.',
    stock: 800,
  },
  {
    id: 5,
    name: 'Sticker Hologram Pelangi',
    slug: 'sticker-hologram-pelangi',
    category: 'Stiker Die Cut',
    price: 28000,
    priceFormatted: 'Rp 28.000',
    imageUrl: '/images/products/hologram.webp',
    rating: 4.9,
    soldCount: 210,
    description: 'Sticker hologram dengan efek pantulan cahaya spektrum pelangi mewah untuk keamanan & branding.',
    stock: 350,
  },
  {
    id: 6,
    name: 'Sticker Transparan Bening',
    slug: 'sticker-transparan-bening',
    category: 'Stiker Label',
    price: 18000,
    priceFormatted: 'Rp 18.000',
    imageUrl: '/images/products/transparan.webp',
    rating: 4.8,
    soldCount: 390,
    description: 'Sticker tembus pandang cocok untuk botol minuman kopi, jus, dan wadah kosmetik bening.',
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
   * PPL-04-04: Ambil daftar katalog produk - mengambil data dari database,
   * fallback ke mock hanya jika koneksi backend total gagal.
   */
  async getProducts(filter: GetProductsFilter = {}): Promise<ApiResponse<Product[]>> {
    const query = new URLSearchParams();
    if (filter.category && filter.category !== 'Semua') query.set('category', filter.category);
    if (filter.sort) query.set('sort', filter.sort);
    if (filter.search) query.set('q', filter.search);

    const endpoint = `/products${query.toString() ? `?${query.toString()}` : ''}`;
    const res = await request<Product[]>(endpoint, { method: 'GET' });

    if (res.success) {
      let data = res.data ?? [];

      if (filter.category && filter.category !== 'Semua') {
        if (filter.category === 'Lainnya') {
          data = data.filter(
            (p) => !['Stiker Die Cut', 'Stiker Label', 'Stiker Vinyl', 'Label Kemasan'].includes(p.category)
          );
        } else {
          data = data.filter((p) => p.category === filter.category);
        }
      }

      if (filter.search && filter.search.trim()) {
        const keyword = filter.search.toLowerCase().trim();
        data = data.filter(
          (p) =>
            p.name.toLowerCase().includes(keyword) ||
            p.category.toLowerCase().includes(keyword) ||
            p.description?.toLowerCase().includes(keyword)
        );
      }

      if (filter.sort) {
        switch (filter.sort) {
          case 'terpopuler':
            data.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
            break;
          case 'terbaru':
            data.sort((a, b) => Number(b.id) - Number(a.id));
            break;
          case 'harga-terendah':
            data.sort((a, b) => a.price - b.price);
            break;
          case 'harga-tertinggi':
            data.sort((a, b) => b.price - a.price);
            break;
        }
      }

      await new Promise((r) => setTimeout(r, 150));

      return {
        success: true,
        data,
      };
    }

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

    await new Promise((r) => setTimeout(r, 150));

    return {
      success: true,
      data: filtered,
    };
  },

  /**
   * Ambil detail 1 produk berdasarkan ID
   * Fungsi ini akan mencoba memanggil backend terlebih dahulu.
   * Jika endpoint backend tidak tersedia (koneksi gagal/500),
   * frontend akan menggunakan data mock sebagai fallback.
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