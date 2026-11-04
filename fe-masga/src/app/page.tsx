'use client';

import React, { useState, useEffect, Suspense } from 'react';
import HeroCarousel from '@/components/catalog/HeroCarousel';
import CategoryChips from '@/components/catalog/CategoryChips';
import ProductCard from '@/components/catalog/ProductCard';
import { productService } from '@/services/productService';
import { Product, ProductCategory, SortOption } from '@/types/product';
import { useSearchParams } from 'next/navigation';
import { Search, Loader2 } from 'lucide-react';

function CatalogContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<ProductCategory>('Semua');
  const [activeSort, setActiveSort] = useState<SortOption>('terpopuler');
  const [searchFilter, setSearchFilter] = useState(initialQuery);

  useEffect(() => {
    if (initialQuery) {
      setSearchFilter(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      setError(null);
      try {
        const res = await productService.getProducts({
          category: activeCategory,
          sort: activeSort,
          search: searchFilter,
        });

        if (res.success && res.data) {
          setProducts(res.data);
        } else {
          setError(res.error || 'Gagal memuat katalog produk.');
        }
      } catch {
        setError('Terjadi kesalahan saat memuat data produk.');
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [activeCategory, activeSort, searchFilter]);

  return (
    <>
      {/* Category Chips & Sorting */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-[#E2E8F0] mb-8">
        <CategoryChips
          activeCategory={activeCategory}
          onSelectCategory={(cat) => setActiveCategory(cat)}
          activeSort={activeSort}
          onSelectSort={(sort) => setActiveSort(sort)}
        />

        {/* Active Search Filter Indicator */}
        {searchFilter && (
          <div className="mt-3 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
            <span>
              Menampilkan hasil pencarian untuk: <strong>&ldquo;{searchFilter}&rdquo;</strong>
            </span>
            <button
              type="button"
              onClick={() => setSearchFilter('')}
              className="text-[#1677FF] hover:underline font-semibold cursor-pointer"
            >
              Hapus Pencarian
            </button>
          </div>
        )}
      </div>

      {/* State: Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-4 border border-[#E2E8F0] animate-pulse space-y-4 shadow-2xs"
            >
              <div className="w-full h-44 bg-[#F1F5F9] rounded-xl" />
              <div className="h-4 bg-[#F1F5F9] rounded w-3/4" />
              <div className="h-3 bg-[#F1F5F9] rounded w-1/2" />
              <div className="flex justify-between items-center pt-2">
                <div className="h-5 bg-[#F1F5F9] rounded w-1/3" />
                <div className="w-9 h-9 bg-[#F1F5F9] rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* State: Error */}
      {!loading && error && (
        <div className="bg-white rounded-2xl p-12 text-center border border-red-200 shadow-sm">
          <p className="text-red-600 font-semibold text-sm mb-3">{error}</p>
          <button
            onClick={() => setActiveCategory('Semua')}
            className="px-5 py-2 bg-[#1677FF] text-white text-xs font-semibold rounded-full hover:bg-[#0F6AF0]"
          >
            Muat Ulang Katalog
          </button>
        </div>
      )}

      {/* State: Empty Result */}
      {!loading && !error && products.length === 0 && (
        <div className="bg-white rounded-3xl p-12 sm:p-16 text-center border border-[#E2E8F0] shadow-2xs max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-base text-[#0F172A]">Produk tidak ditemukan</h3>
          <p className="text-xs text-[#64748B] mt-1.5 max-w-sm mx-auto">
            Tidak ada produk stiker yang cocok dengan filter atau kata kunci pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('Semua');
              setSearchFilter('');
            }}
            className="mt-5 px-6 py-2.5 bg-[#1677FF] hover:bg-[#0F6AF0] text-white text-xs font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
          >
            Reset Filter & Tampilkan Semua
          </button>
        </div>
      )}

      {/* State: Product Grid (4 kolom desktop, 2 kolom tablet, 1-2 mobile) */}
      {!loading && !error && products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#EAF4FF]">
      
      {/* 1. Hero Carousel (3 slides dengan dot indicators sesuai mockup) */}
      <HeroCarousel />

      {/* 2. Section Katalog Produk (Accessible for Guests) */}
      <section id="katalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Suspense
          fallback={
            <div className="p-12 flex justify-center items-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#1677FF]" />
            </div>
          }
        >
          <CatalogContent />
        </Suspense>
      </section>

      {/* 3. Section Cara Pesan (Anchor #cara-pesan) */}
      <section id="cara-pesan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E2E8F0] shadow-xs">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-bold text-[#1677FF] uppercase tracking-wider">
              Panduan Praktis
            </span>
            <h2 className="text-2xl font-black text-[#0F172A] mt-1">
              Cara Pemesanan Stiker di Masga Print Store
            </h2>
            <p className="text-xs text-[#64748B] mt-2">
              Hanya 4 langkah mudah untuk mendapatkan stiker custom berkualitas untuk bisnis Anda
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#1677FF] text-white font-bold text-xs flex items-center justify-center">
                1
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Pilih Produk & Varian</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Jelajahi katalog stiker die-cut, vinyl, atau label kemasan sesuai kebutuhan produk Anda.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#1677FF] text-white font-bold text-xs flex items-center justify-center">
                2
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Unggah Desain</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Upload file desain custom Anda (JPG/PNG/PDF) atau pilih template desain yang tersedia.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#1677FF] text-white font-bold text-xs flex items-center justify-center">
                3
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Hitung Ongkir & Bayar</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Ongkir dihitung otomatis berdasarkan alamat tujuan. Bayar instan via QRIS atau Virtual Account.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#1677FF] text-white font-bold text-xs flex items-center justify-center">
                4
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Cetak & Pengiriman</h3>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Pesanan dicetak presisi oleh tim Masga Printing dan dikirim langsung dengan nomor resi pelacakan.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
