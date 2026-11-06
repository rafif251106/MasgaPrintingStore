'use client';

import React from 'react';
import ProductDetail from '@/features/product/components/ProductDetail';

interface ClientProps {
  id: string;
}

/**
 * Halaman Client View untuk Detail Produk (PPL-05-04)
 * Mengintegrasikan modul ProductDetail dengan sistem pemilihan varian reaktif dan modul unggah desain custom.
 */
export default function ProductDetailClient({ id }: ClientProps) {
  return <ProductDetail productId={id} />;
}
