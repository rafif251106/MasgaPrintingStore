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
} from 'lucide-react';
import { ProductDetailProps, ProductDetailData } from '../types';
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
  const { product, designType, totalPriceFormatted, isInStock, isAddingToCart, handleAddToCart } =
    useProductConfig();
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'delivery'>('desc');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. BREADCRUMB & BACK BUTTON NAVIGATION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[#64748B] flex-wrap">
          <Link href="/" className="hover:text-[#1677FF] transition-colors">
            Beranda
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/#katalog" className="hover:text-[#1677FF] transition-colors">
            Katalog
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#64748B]">{product.category}</span>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-[#0F172A] font-semibold truncate max-w-[200px]">
            {product.name}
          </span>
        </nav>

        <Link
          href="/#katalog"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:text-[#1677FF] hover:border-[#9ED9FF] hover:bg-[#EAF4FF] shadow-2xs transition-all w-fit"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Katalog</span>
        </Link>
      </div>

      {/* 2. MAIN 2-COLUMN GRID (MOBILE FIRST & DESKTOP SPLIT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT COLUMN: PRODUCT GALLERY (STICKY ON DESKTOP) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <ProductGallery
            name={product.name}
            mainImage={product.imageUrl}
            category={product.category}
            rating={product.rating}
            soldCount={product.soldCount}
          />
        </div>

        {/* RIGHT COLUMN: CONFIGURATOR (VARIAN, UPLOAD, PRICE SUMMARY) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm space-y-6">
          {/* Product Header */}
          <div className="space-y-2 border-b border-[#E2E8F0] pb-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold">
              {product.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              {product.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Varian Selector (Ukuran, Material, Mode Desain & Template) */}
          <VariantSelector
            variants={product.variants}
            materials={product.materials}
            designTypes={product.design_types}
            designTemplates={product.design_templates}
          />

          {/* Modul Unggah Desain Custom (Kondisional: hanya muncul jika mode 'custom') */}
          {designType === 'custom' && (
            <div className="border-t border-[#E2E8F0] pt-6 animate-fadeIn">
              <DesignUploader config={product.upload_config} />
            </div>
          )}

          {/* Ringkasan Harga Real-time, Kuantitas, Catatan, & Tombol Keranjang */}
          <div className="border-t border-[#E2E8F0] pt-6">
            <ProductPriceSummary />
          </div>
        </div>
      </div>

      {/* 3. PRODUCT SPECIFICATIONS & PRODUCTION INFO TABS */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm">
        {/* Tab Headers */}
        <div className="flex border-b border-[#E2E8F0] gap-6 text-xs sm:text-sm font-bold overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('desc')}
            className={`pb-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'desc'
                ? 'border-[#1677FF] text-[#1677FF]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Keunggulan & Spesifikasi</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`pb-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'specs'
                ? 'border-[#1677FF] text-[#1677FF]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>Panduan File Desain</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('delivery')}
            className={`pb-3 border-b-2 transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'delivery'
                ? 'border-[#1677FF] text-[#1677FF]'
                : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Pengiriman & Garansi</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="pt-6 text-xs sm:text-sm text-[#64748B] leading-relaxed">
          {activeTab === 'desc' && (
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
          )}

          {activeTab === 'specs' && (
            <div className="space-y-4">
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
          )}

          {activeTab === 'delivery' && (
            <div className="space-y-4">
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
          )}
        </div>
      </div>

      {/* 4. MOBILE-ONLY STICKY BOTTOM CONVERSION BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] p-4 shadow-[0_-8px_20px_rgba(0,0,0,0.06)] flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-[#64748B] block">Total Biaya:</span>
          <span className="text-lg font-black text-[#1677FF] leading-tight">
            {totalPriceFormatted}
          </span>
        </div>

        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={!isInStock}
          isLoading={isAddingToCart}
          size="md"
          leftIcon={<ShoppingCart className="w-4 h-4" />}
          className="rounded-full shadow-[0_6px_16px_rgba(22,119,255,0.3)] shrink-0"
        >
          {isInStock ? 'Tambah Keranjang' : 'Stok Habis'}
        </Button>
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
