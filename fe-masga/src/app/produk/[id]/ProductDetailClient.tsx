'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { productService } from '@/services/productService';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, Loader2, Star } from 'lucide-react';

interface ClientProps {
  id: string;
}

export default function ProductDetailClient({ id }: ClientProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { addToCart } = useCart();

  useEffect(() => {
    async function loadProduct() {
      if (!id) return;
      setLoading(true);
      const res = await productService.getProductById(id);
      if (res.success && res.data) {
        setProduct(res.data);
      } else {
        setError(res.error || 'Produk tidak ditemukan.');
      }
      setLoading(false);
    }
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-2" />
        <p className="text-xs text-[#64748B]">Memuat detail stiker...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h2 className="text-lg font-bold text-[#0F172A] mb-2">Produk Tidak Ditemukan</h2>
        <p className="text-xs text-[#64748B] mb-6">
          {error || 'Produk dengan ID ini tidak tersedia di katalog saat ini.'}
        </p>
        <Link
          href="/#katalog"
          className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#1677FF] hover:bg-[#0F6AF0] text-white text-xs font-semibold shadow-xs transition-all"
        >
          Kembali ke Katalog Produk
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Button */}
      <div className="mb-6">
        <Link
          href="/#katalog"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:text-[#1677FF] hover:border-[#9ED9FF] hover:bg-[#EAF4FF] shadow-xs transition-all"
        >
          Kembali ke Katalog Produk
        </Link>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E2E8F0] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left Image Placeholder */}
        <div className="w-full h-72 sm:h-80 bg-gradient-to-tr from-[#EAF4FF] to-[#F0F7FF] rounded-2xl flex items-center justify-center p-8 border border-[#E2E8F0] text-center">
          <div>
            <div className="w-24 h-24 rounded-full bg-white shadow-md mx-auto mb-3 flex items-center justify-center text-[#1677FF] font-black text-xl border border-[#9ED9FF]">
              M
            </div>
            <p className="text-sm font-bold text-[#0F172A]">{product.name}</p>
            <span className="text-xs text-[#1677FF] font-medium">{product.category}</span>
          </div>
        </div>

        {/* Right Details */}
        <div className="space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold">
            {product.category}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <div className="flex items-center text-amber-500">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-bold ml-1 text-[#0F172A]">{product.rating || 5.0}</span>
            </div>
            <span>•</span>
            <span>{product.soldCount || 100}+ terjual</span>
            <span>•</span>
            <span className="text-emerald-600 font-medium">Stok Tersedia</span>
          </div>

          <div className="py-2">
            <span className="text-3xl font-black text-[#1677FF]">
              {product.priceFormatted}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
            {product.description ||
              'Stiker berkualitas cetak tinggi dengan ketahanan air dan lem yang kuat. Cocok untuk kebutuhan kemasan produk UMKM Anda.'}
          </p>

          <div className="pt-2">
            <p className="text-[11px] text-[#64748B] italic mb-3">
              * Halaman detail lengkap (pilihan varian ukuran & form upload file desain custom)
              dikerjakan pada task <strong>PPL-05-04</strong>.
            </p>

            <button
              type="button"
              onClick={() => {
                const added = addToCart(product);
                if (added) {
                  alert(`"${product.name}" berhasil ditambahkan ke keranjang!`);
                }
              }}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#1677FF] hover:bg-[#0F6AF0] text-white font-semibold text-sm rounded-full shadow-[0_6px_20px_rgba(22,119,255,0.35)] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Tambah ke Keranjang</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

