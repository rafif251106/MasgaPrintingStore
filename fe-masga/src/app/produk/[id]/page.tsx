import React, { Suspense } from 'react';
import ProductDetailClient from './ProductDetailClient';
import { Loader2 } from 'lucide-react';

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

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-2" />
          <p className="text-xs text-[#64748B]">Memuat detail stiker...</p>
        </div>
      }
    >
      <ProductDetailClient id={id} />
    </Suspense>
  );
}
