'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import HeroCarousel from '@/components/catalog/HeroCarousel';
import CategoryChips from '@/components/catalog/CategoryChips';
import ProductCard from '@/components/catalog/ProductCard';
import { productService } from '@/services/productService';
import { Product, ProductCategory, SortOption, CategoryOption } from '@/types/product';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Loader2,
  Layers,
  UploadCloud,
  CreditCard,
  Truck,
  Sparkles,
  CheckCircle2,
  X,
  Filter,
} from 'lucide-react';

function CatalogContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [rawProducts, setRawProducts] = useState<Product[]>([]);
  const [backendCategories, setBackendCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCategory, setActiveCategory] = useState<ProductCategory>('Semua');
  const [activeSort, setActiveSort] = useState<SortOption>('terpopuler');
  const [searchFilter, setSearchFilter] = useState(initialQuery);

  useEffect(() => {
    let active = true;
    if (initialQuery) {
      void Promise.resolve().then(() => {
        if (!active) return;
        setSearchFilter(initialQuery);
      });
    }
    return () => {
      active = false;
    };
  }, [initialQuery]);

  // Load backend categories for metadata/slugs
  useEffect(() => {
    let active = true;
    async function loadCategories() {
      try {
        const res = await productService.getCategories();
        if (!active) return;
        if (res.success && res.data) {
          const list: CategoryOption[] = res.data.map((c) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            count: c.products_count ?? 0,
          }));
          setBackendCategories(list);
        }
      } catch {
        // Fallback silently if categories endpoint is unavailable
      }
    }
    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  // Fetch products from catalog
  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      setLoading(true);
      setError(null);
      try {
        const res = await productService.getProducts({
          sort: activeSort,
          search: searchFilter,
        });

        if (!active) return;

        if (res.success && res.data) {
          setRawProducts(res.data);
        } else {
          setError(res.error || 'Gagal memuat katalog produk.');
        }
      } catch {
        if (active) setError('Terjadi kesalahan saat memuat data produk.');
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProducts();
    return () => {
      active = false;
    };
  }, [activeSort, searchFilter]);

  // Kategori dinamis mengikuti produk yang terdaftar pada produk yang muncul
  const dynamicCategories: CategoryOption[] = useMemo(() => {
    const countMap = new Map<string, number>();

    rawProducts.forEach((p) => {
      const catName = (p.category || 'Lainnya').trim();
      countMap.set(catName, (countMap.get(catName) || 0) + 1);
    });

    // Urutkan kategori berdasarkan yang terdaftar di backend atau abjad
    const result: CategoryOption[] = [];
    const processedNames = new Set<string>();

    backendCategories.forEach((bCat) => {
      const count = countMap.get(bCat.name) || 0;
      if (count > 0) {
        result.push({
          id: bCat.id,
          name: bCat.name,
          slug: bCat.slug,
          count,
        });
        processedNames.add(bCat.name.toLowerCase());
      }
    });

    // Tambahkan kategori produk lain jika ada yang belum terdaftar di backendCategories
    countMap.forEach((count, name) => {
      if (!processedNames.has(name.toLowerCase())) {
        result.push({
          name,
          count,
        });
      }
    });

    return result;
  }, [rawProducts, backendCategories]);

  // Filter produk berdasarkan kategori aktif
  const displayedProducts = useMemo(() => {
    if (activeCategory === 'Semua') {
      return rawProducts;
    }
    const target = activeCategory.trim().toLowerCase();
    return rawProducts.filter(
      (p) => (p.category || '').trim().toLowerCase() === target
    );
  }, [rawProducts, activeCategory]);

  return (
    <>
      {/* Category Chips, Filter by Category Button, & Sorting Bar */}
      <div className="mb-6 space-y-3">
        <CategoryChips
          categories={dynamicCategories}
          activeCategory={activeCategory}
          onSelectCategory={(cat) => setActiveCategory(cat)}
          activeSort={activeSort}
          onSelectSort={(sort) => setActiveSort(sort)}
          totalCount={rawProducts.length}
        />

        {/* Active Filter Indicators */}
        {(activeCategory !== 'Semua' || searchFilter) && (
          <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-white border border-[#E2E8F0] text-xs text-[#64748B] shadow-2xs">
            <span className="font-semibold text-[#0F172A] flex items-center gap-1.5 pl-1">
              <Filter className="w-3.5 h-3.5 text-[#1677FF]" />
              Filter Aktif:
            </span>

            {/* Kategori Filter Pill */}
            {activeCategory !== 'Semua' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] font-bold text-xs border border-[#C5E8FF]">
                <span>Kategori: {activeCategory}</span>
                <button
                  type="button"
                  onClick={() => setActiveCategory('Semua')}
                  className="hover:text-red-500 transition-colors cursor-pointer"
                  title="Hapus filter kategori"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </span>
            )}

            {/* Pencarian Filter Pill */}
            {searchFilter && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F5F9] text-[#0F172A] font-bold text-xs border border-[#CBD5E1]">
                <span>Cari: &ldquo;{searchFilter}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setSearchFilter('')}
                  className="hover:text-red-500 transition-colors cursor-pointer"
                  title="Hapus filter pencarian"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveCategory('Semua');
                setSearchFilter('');
              }}
              className="ml-auto text-[11px] text-[#1677FF] hover:underline font-bold cursor-pointer pr-1"
            >
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>

      {/* State: Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl p-4 border border-[#E2E8F0] animate-pulse space-y-4 shadow-xs"
            >
              <div className="w-full h-48 bg-[#F1F5F9] rounded-2xl" />
              <div className="h-4 bg-[#F1F5F9] rounded-full w-3/4" />
              <div className="h-3 bg-[#F1F5F9] rounded-full w-1/2" />
              <div className="flex justify-between items-center pt-2">
                <div className="h-5 bg-[#F1F5F9] rounded-full w-1/3" />
                <div className="w-10 h-10 bg-[#F1F5F9] rounded-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* State: Error */}
      {!loading && error && (
        <div className="bg-white rounded-3xl p-12 text-center border border-red-200 shadow-sm max-w-lg mx-auto">
          <p className="text-red-600 font-semibold text-sm mb-3">{error}</p>
          <button
            onClick={() => setActiveCategory('Semua')}
            className="px-6 py-2.5 bg-[#1677FF] text-white text-xs font-semibold rounded-full hover:bg-[#0F6AF0] transition-colors cursor-pointer"
          >
            Muat Ulang Katalog
          </button>
        </div>
      )}

      {/* State: Empty Result */}
      {!loading && !error && displayedProducts.length === 0 && (
        <div className="bg-white rounded-3xl p-12 sm:p-16 text-center border border-[#E2E8F0] shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="font-bold text-base text-[#0F172A]">Produk tidak ditemukan</h3>
          <p className="text-xs text-[#64748B] mt-1.5 max-w-sm mx-auto">
            {activeCategory !== 'Semua'
              ? `Belum ada produk stiker yang terdaftar dalam kategori "${activeCategory}".`
              : 'Tidak ada produk stiker yang cocok dengan filter atau kata kunci pencarian Anda.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('Semua');
              setSearchFilter('');
            }}
            className="mt-5 px-6 py-2.5 bg-[#1677FF] hover:bg-[#0F6AF0] text-white text-xs font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
          >
            Reset Filter &amp; Tampilkan Semua
          </button>
        </div>
      )}

      {/* State: Product Grid (4 kolom desktop, 2 kolom tablet, 1-2 mobile) */}
      {!loading && !error && displayedProducts.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {displayedProducts.map((product) => (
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
            <div className="p-16 flex flex-col justify-center items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#1677FF]" />
              <p className="text-xs text-[#64748B]">Memuat katalog stiker Masga Printing...</p>
            </div>
          }
        >
          <CatalogContent />
        </Suspense>
      </section>

      {/* 3. Section Cara Pesan (Anchor #cara-pesan) */}
      <section id="cara-pesan" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
        <div className="bg-white rounded-3xl sm:rounded-[32px] p-4 sm:p-12 border border-[#E2E8F0] shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-6 sm:mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Panduan Pemesanan
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#0F172A] mt-2 tracking-tight">
              Cara Pemesanan Stiker di Masga Print Store
            </h2>
            <p className="text-[11px] sm:text-sm text-[#64748B] mt-2">
              4 langkah praktis memesan stiker custom berkualitas tinggi untuk produk dan kemasan bisnis Anda
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            
            {/* Step 1 */}
            <div className="p-3 sm:p-6 rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]/60 border border-[#E2E8F0] space-y-2 sm:space-y-3 relative group hover:border-[#9ED9FF] hover:bg-white transition-all shadow-2xs">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#1677FF] text-white font-black text-sm flex items-center justify-center shadow-xs">
                <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">1. Pilih Produk &amp; Varian</h3>
              <p className="text-[10px] sm:text-xs text-[#64748B] leading-relaxed">
                Jelajahi katalog stiker die-cut, vinyl tahan air, atau label kemasan kraft sesuai kebutuhan Anda.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-3 sm:p-6 rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]/60 border border-[#E2E8F0] space-y-2 sm:space-y-3 relative group hover:border-[#9ED9FF] hover:bg-white transition-all shadow-2xs">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#1677FF] text-white font-black text-sm flex items-center justify-center shadow-xs">
                <UploadCloud className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">2. Unggah Desain Custom</h3>
              <p className="text-[10px] sm:text-xs text-[#64748B] leading-relaxed">
                Unggah file desain Anda (JPG, PNG, atau PDF) secara langsung tanpa perlu kirim berkas lewat chat.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-3 sm:p-6 rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]/60 border border-[#E2E8F0] space-y-2 sm:space-y-3 relative group hover:border-[#9ED9FF] hover:bg-white transition-all shadow-2xs">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#1677FF] text-white font-black text-sm flex items-center justify-center shadow-xs">
                <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">3. Cek Ongkir &amp; Bayar</h3>
              <p className="text-[10px] sm:text-xs text-[#64748B] leading-relaxed">
                Ongkos kirim dikalkulasi otomatis sesuai alamat tujuan. Bayar aman via QRIS atau Virtual Account.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-3 sm:p-6 rounded-2xl bg-gradient-to-b from-[#F8FAFC] to-[#F1F5F9]/60 border border-[#E2E8F0] space-y-2 sm:space-y-3 relative group hover:border-[#9ED9FF] hover:bg-white transition-all shadow-2xs">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#1677FF] text-white font-black text-sm flex items-center justify-center shadow-xs">
                <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <h3 className="font-bold text-xs sm:text-sm text-[#0F172A]">4. Cetak &amp; Kirim Resi</h3>
              <p className="text-[10px] sm:text-xs text-[#64748B] leading-relaxed">
                Pesanan dicetak presisi oleh tim Masga Printing dan langsung dikirim lengkap dengan nomor resi pelacakan.
              </p>
            </div>

          </div>

          {/* Value Props Strip */}
          <div className="mt-5 sm:mt-8 pt-5 sm:pt-8 border-t border-[#F1F5F9] grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-center">
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-semibold text-[#0F172A]">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1677FF] shrink-0" />
              <span>Vinyl Anti Air &amp; Pudar</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-semibold text-[#0F172A]">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1677FF] shrink-0" />
              <span>Potong Presisi Die Cut</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-semibold text-[#0F172A]">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1677FF] shrink-0" />
              <span>Kalkulasi Ongkir Akurat</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-semibold text-[#0F172A]">
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1677FF] shrink-0" />
              <span>Dukungan UMKM Lokal</span>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
