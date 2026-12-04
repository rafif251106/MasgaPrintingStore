'use client';

import Link from 'next/link';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function CartEmptyState() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center sm:py-20">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#1677FF]">
        <ShoppingBag className="h-8 w-8 stroke-[1.8]" />
      </div>
      <h2 className="text-xl font-bold tracking-tight text-[#0F172A]">
        Keranjang masih kosong
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
        Pilih produk dari katalog untuk mulai berbelanja.
      </p>
      <Link href="/#katalog" className="mt-6 w-full max-w-xs">
        <Button size="md" fullWidth rightIcon={<ArrowRight className="h-4 w-4" />}>
          Lihat katalog
        </Button>
      </Link>
    </div>
  );
}
