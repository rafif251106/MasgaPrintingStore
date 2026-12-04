import React, { Suspense } from 'react';
import ProductDetailClient from './ProductDetailClient';
import ProductDetailSkeleton from '@/features/product/components/ProductDetailSkeleton';

export function generateStaticParams() {
  return [
    { id: '1' },
    { id: '2' },
    { id: '3' },
    { id: '4' },
    { id: '5' },
    { id: '6' },
  ];
}

interface PageProps {
  params: Promise<{ id: string }>;
}

async function ProductDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetailClient id={id} />;
}

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={<ProductDetailSkeleton />}
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
