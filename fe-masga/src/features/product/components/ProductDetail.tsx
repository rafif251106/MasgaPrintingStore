'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Loader2,
  ChevronRight,
  ArrowLeft,
  Truck,
  RotateCcw,
  Sparkles,
  Layers,
  FileCheck2,
  ShoppingCart,
  Star,
  ChevronDown,
} from 'lucide-react';
import { ProductDetailProps, ProductDetailData } from '../types';
import { formatRupiah } from '@/lib/api';
import { productDetailService } from '../services/productDetailService';
import { ProductConfigProvider, useProductConfig } from '../context/ProductConfigContext';
import ProductGallery from './ProductGallery';
import VariantSelector from './VariantSelector';
import DesignUploader from './DesignUploader';
import ProductPriceSummary from './ProductPriceSummary';
import Button from '@/components/ui/Button';

/**
 * Komponen Internal View yang berjalan di dalam ProductConfigProvider
 */
function ProductDetailInner() {
  const { product, selectedVariant, quantity, designType, isInStock, isAddingToCart, handleAddToCart } =
    useProductConfig();
  const activePrices = product.variants.filter((variant) => variant.is_active).map((variant) => variant.price);
  const prices = activePrices.length ? activePrices : product.variants.map((variant) => variant.price);
  const priceMin = prices.length ? Math.min(...prices) : product.price_min || 0;
  const priceMax = prices.length ? Math.max(...prices) : product.price_max || priceMin;
  const displayPrice = selectedVariant
    ? formatRupiah(selectedVariant.price)
    : priceMin === priceMax
      ? formatRupiah(priceMin)
      : `${formatRupiah(priceMin)} – ${formatRupiah(priceMax)}`;

  const calculatedUnitPrice = selectedVariant
    ? Number(selectedVariant.price)
    : priceMin;
  const calculatedTotalPrice = calculatedUnitPrice * (quantity || 1);
  const displayTotalPrice = selectedVariant
    ? formatRupiah(calculatedTotalPrice)
    : priceMin === priceMax
      ? formatRupiah(priceMin * (quantity || 1))
      : `${formatRupiah(priceMin * (quantity || 1))} – ${formatRupiah(priceMax * (quantity || 1))}`;

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 pb-32 pt-4 sm:space-y-8 sm:px-6 sm:py-8 lg:px-8 lg:pb-8">
      {/* 1. BREADCRUMB & BACK BUTTON NAVIGATION */}
      <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-[#64748B]">
          <Link href="/" className="hover:text-[#1677FF] transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/#katalog" className="hover:text-[#1677FF] transition-colors">
            Katalog
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="max-w-[72px] truncate text-[#64748B] sm:max-w-none">{product.category}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="max-w-[92px] truncate font-semibold text-[#0F172A] sm:max-w-[200px]">
            {product.name}
          </span>
        </nav>

        <Link
          href="/#katalog"
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-[#9ED9FF] hover:bg-[#EAF4FF] hover:text-[#1677FF] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
        >
          <ArrowLeft className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          <span className="hidden sm:inline">Kembali ke Katalog</span>
          <span className="sm:hidden">Kembali</span>
        </Link>
      </div>

      {/* 2. MAIN 2-COLUMN GRID (MOBILE FIRST & DESKTOP SPLIT) */}
      <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12 lg:gap-10">
        {/* LEFT COLUMN: PRODUCT GALLERY (STICKY ON DESKTOP) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <ProductGallery
            name={product.name}
            mainImage={product.imageUrl}
            galleryImages={product.galleryImages}
          />
        </div>

        {/* RIGHT COLUMN: CONFIGURATOR (VARIAN, UPLOAD, PRICE SUMMARY) */}
        <div className="space-y-4 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm sm:col-span-1 sm:space-y-6 sm:rounded-3xl sm:p-8 lg:col-span-7">
          {/* Product Header */}
          <div className="space-y-1.5 border-b border-[#E2E8F0] pb-3 sm:space-y-2 sm:pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-block max-w-[65%] truncate rounded-full bg-[#EAF4FF] px-2.5 py-1 text-[10px] font-bold text-[#1677FF] sm:px-3 sm:text-xs">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 sm:text-xs">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating} <span className="text-slate-400">· {product.soldCount}+ terjual</span>
              </span>
            </div>
            <div className="pt-1">
              <span className="text-base font-bold leading-tight text-[#1677FF] sm:text-lg">{displayPrice}</span>
            </div>
            <h1 className="break-words text-base font-bold leading-snug tracking-tight text-[#0F172A] sm:text-xl lg:text-2xl">
              {product.name}
            </h1>
            <details className="pt-0.5">
              <summary className="w-fit cursor-pointer text-[11px] font-semibold text-[#1677FF] hover:underline sm:text-xs">
                Lihat deskripsi produk
              </summary>
              <p className="mt-1.5 text-[11px] leading-5 text-[#64748B] sm:text-sm sm:leading-relaxed">
                {product.description}
              </p>
            </details>
          </div>

          {/* Varian Selector (Ukuran, Material, Mode Desain & Template) */}
          <VariantSelector
            variants={product.variants}
            designTypes={product.design_types}
            designTemplates={product.design_templates}
          />

          {/* Modul Unggah Desain Custom (Kondisional: hanya muncul jika mode 'custom') */}
          {designType === 'custom' && (
            <div className="animate-fadeIn border-t border-[#E2E8F0] pt-4 sm:pt-6">
              <DesignUploader config={product.upload_config} />
            </div>
          )}

          {/* Ringkasan Harga Real-time, Kuantitas, Catatan, & Tombol Keranjang */}
          <div className="border-t border-[#E2E8F0] pt-4 sm:pt-6">
            <ProductPriceSummary />
          </div>
        </div>
      </div>

      {/* 3. COLLAPSED PRODUCT INFORMATION */}
      <div className="space-y-2 rounded-2xl border border-[#E2E8F0] bg-white p-2.5 shadow-sm sm:space-y-3 sm:rounded-3xl sm:p-4">
        <details className="group rounded-xl border border-[#E2E8F0] bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-xs font-semibold text-[#0F172A] marker:hidden sm:px-4 sm:py-3 sm:text-sm">
            <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-[#1677FF]" />Keunggulan & Spesifikasi</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-[#E2E8F0] px-3 py-3 text-[11px] leading-5 text-[#64748B] sm:px-4 sm:text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-bold text-[#0F172A]">Spesifikasi Cetak Masga:</h3>
                <ul className="space-y-2 list-disc list-inside">
                  <li>Tipe Cetak: Resolusi Tinggi Indoor Eco-Solvent / UV Flatbed</li>
                  <li>Bahan Utama: Premium Vinyl Waterproof (Anti Sobek & Tahan Sinar UV)</li>
                  <li>Daya Rekat: High-Tack Adhesive (Kuat menempel di plastik, kaca, botol, dan kardus)</li>
                  <li>Tipe Potongan: Die Cut (Potong putus satuan) & Kiss Cut (Lembaran mudah dilepas)</li>
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="font-bold text-[#0F172A]">Cocok Untuk:</h3>
                <ul className="space-y-2 list-disc list-inside">
                  <li>Stiker Label Kemasan Makanan & Minuman Dingin (Frozen Food Aman)</li>
                  <li>Merchandise Komunitas, Band, dan Brand Distro</li>
                  <li>Branding Laptop, Casing HP, Helm, dan Kendaraan</li>
                  <li>Segel Pengiriman Paket Olshop (Security Void / Tamper Proof)</li>
                </ul>
              </div>
            </div>
          </div>
        </details>

        <details className="group rounded-xl border border-[#E2E8F0] bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-xs font-semibold text-[#0F172A] marker:hidden sm:px-4 sm:py-3 sm:text-sm">
            <span className="flex items-center gap-2"><FileCheck2 className="h-4 w-4 text-[#1677FF]" />Panduan File Desain</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="border-t border-[#E2E8F0] px-3 py-3 text-[11px] leading-5 text-[#64748B] sm:px-4 sm:text-xs">
            <div className="space-y-3">
              <p>
                Untuk memastikan hasil cetak stiker Anda tajam, tidak pecah, dan warna akurat sesuai ekspektasi:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="font-bold text-[#0F172A] mb-1">1. Format Berkas</p>
                  <p className="text-xs">Gunakan format JPG, PNG dengan transparansi, atau PDF vector.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="font-bold text-[#0F172A] mb-1">2. Resolusi (DPI)</p>
                  <p className="text-xs">Minimal 300 DPI pada ukuran asli 1:1 agar teks kecil tetap terbaca jernih.</p>
                </div>
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="font-bold text-[#0F172A] mb-1">3. Color Mode</p>
                  <p className="text-xs">Format CMYK disarankan untuk menghindari penurunan kontras warna saat dicetak.</p>
                </div>
              </div>
            </div>
          </div>
        </details>

        <details className="group rounded-xl border border-[#E2E8F0] bg-white">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-xs font-semibold text-[#0F172A] marker:hidden sm:px-4 sm:py-3 sm:text-sm">
            <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-[#1677FF]" />Pengiriman & Garansi</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-3 border-t border-[#E2E8F0] px-3 py-3 text-[11px] leading-5 text-[#64748B] sm:px-4 sm:text-xs">
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-[#1677FF] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0F172A]">Waktu Produksi Cepat</p>
                  <p className="text-xs">Proses cetak dan cutting rata-rata selesai dalam 1 &ndash; 2 hari kerja setelah desain disetujui.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <RotateCcw className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0F172A]">Garansi Cetak Ulang</p>
                  <p className="text-xs">Jika terjadi kesalahan cetak, potongan melenceng, atau cacat produksi dari pihak Masga Printing, kami siap mencetak ulang 100% gratis.</p>
                </div>
              </div>
          </div>
        </details>
      </div>

      {/* 4. MOBILE-ONLY FLOATING BOTTOM CONVERSION BAR (SEDANG/JAUH DARI FRAME LAYAR) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white p-3 shadow-lg lg:hidden sm:p-4">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div className="min-w-0 pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">Total ({quantity} pcs)</span>
            </div>
            <span className="block truncate text-sm font-black tracking-tight text-[#1677FF] sm:text-base">{displayTotalPrice}</span>
          </div>
          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={!selectedVariant || !isInStock}
            isLoading={isAddingToCart}
            size="sm"
            leftIcon={<ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
            className={`max-w-[200px] flex-1 rounded-xl px-3 py-2.5 text-xs font-bold shadow-md sm:px-4 sm:text-sm ${!selectedVariant || !isInStock ? 'border-slate-200 bg-slate-200 text-slate-500 shadow-none hover:bg-slate-200 hover:shadow-none' : ''}`}
          >
            {!selectedVariant ? 'Pilih Varian' : isInStock ? 'Tambah Keranjang' : 'Stok Habis'}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Komponen Utama ProductDetail (Export Utama)
 * Menangani fetch data, loading skeleton, error handling, dan membungkus dengan Context Provider
 */
export default function ProductDetail({ productId, initialData }: ProductDetailProps) {
  const [data, setData] = useState<ProductDetailData | null>(initialData || null);
  const [loading, setLoading] = useState<boolean>(!initialData);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) return;

    let active = true;
    async function loadData() {
      setLoading(true);
      const res = await productDetailService.getProductDetail(productId);
      if (active) {
        if (res.success && res.data) {
          setData(res.data);
        } else {
          setError(res.error || 'Detail stiker tidak ditemukan.');
        }
        setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [productId, initialData]);

  const activeData = initialData ?? data;

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 animate-spin text-[#1677FF] mb-3" />
        <p className="text-xs sm:text-sm font-semibold text-[#0F172A]">
          Memuat konfigurator detail produk...
        </p>
        <p className="text-[11px] text-[#64748B]">Menyiapkan varian ukuran dan studio unggah desain</p>
      </div>
    );
  }

  // Error State
  if (error || !activeData) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 border border-red-200 flex items-center justify-center mx-auto mb-4">
          <Layers className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-[#0F172A] mb-2">Produk Tidak Ditemukan</h2>
        <p className="text-xs text-[#64748B] mb-6">
          {error || 'Produk dengan ID ini tidak tersedia di katalog Masga Print Store saat ini.'}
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
    <ProductConfigProvider product={activeData}>
      <ProductDetailInner />
    </ProductConfigProvider>
  );
}
