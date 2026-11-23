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
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white p-2.5 text-xs text-[#64748B] shadow-2xs sm:gap-2.5 sm:p-3">
            <span className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-[#0F172A]">
              <Filter className="w-3.5 h-3.5 text-[#1677FF]" />
              Filter Aktif:
            </span>

            {/* Kategori Filter Pill */}
            {activeCategory !== 'Semua' && (
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#C5E8FF] bg-[#EAF4FF] px-2.5 py-1 text-xs font-bold text-[#1677FF]">
                <span className="max-w-[180px] truncate">Kategori: {activeCategory}</span>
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
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-1 text-xs font-bold text-[#0F172A]">
                <span className="max-w-[180px] truncate">Cari: &ldquo;{searchFilter}&rdquo;</span>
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
              className="ml-auto shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#1677FF] transition-colors hover:bg-[#EAF4FF] hover:underline cursor-pointer"
            >
              Reset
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
        <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-[#E2E8F0]">
          <div className="mb-5 sm:mb-7">
            <h2 className="text-lg sm:text-2xl font-bold text-[#0F172A] tracking-tight">Panduan Pemesanan</h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">Ikuti langkah berikut untuk menyelesaikan pesanan.</p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {([
              ['01', 'Pilih produk', 'Pilih jenis stiker dan varian yang sesuai.'],
              ['02', 'Kirim desain', 'Unggah desain saat mengatur produk.'],
              ['03', 'Atur pengiriman', 'Isi alamat, cek ongkir, lalu pilih pembayaran.'],
              ['04', 'Pantau pesanan', 'Selesaikan pembayaran dan cek status pesanan.'],
            ] as const).map(([number, title, description]) => (
              <li key={number} className="flex gap-3 rounded-xl border border-[#E2E8F0] p-3.5 sm:p-4">
                <span className="pt-0.5 text-xs font-bold tabular-nums text-[#1677FF]">{number}</span>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

    </div>
  );
}
