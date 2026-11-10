export type ProductCategory = string;

export interface CategoryOption {
  id?: number;
  name: string;
  slug?: string;
  count?: number;
}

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
  defaultVariantId?: number;
  defaultTemplateId?: number;
}

