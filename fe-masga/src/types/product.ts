export type ProductCategory =
  | 'Semua'
  | 'Stiker Die Cut'
  | 'Stiker Label'
  | 'Stiker Vinyl'
  | 'Label Kemasan'
  | 'Stiker Hologram'
  | 'Stiker Transparan'
  | 'Lainnya';

export type SortOption = 'terpopuler' | 'terbaru' | 'harga-terendah' | 'harga-tertinggi';

export interface Product {
  id: number | string;
  name: string;
  slug: string;
  category: ProductCategory;
  price: number;
  priceFormatted: string;
  imageUrl: string;
  rating?: number;
  soldCount?: number;
  description?: string;
  stock?: number;
}

