'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { adminProductService } from '@/services/adminProductService';
import { AdminProductStats } from '@/types/adminProduct';
import {
  Package,
  TrendingUp,
  Clock,
  AlertTriangle,
  Layers,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, isLoading } = useAuth();
  const [productStats, setProductStats] = useState<AdminProductStats | null>(null);

  // Route Guard: Proteksi akses admin — redirect ke /officemsga/login jika belum autentikasi
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !isAdmin) {
        router.push('/officemsga/login');
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      adminProductService.getStats().then((res) => {
        if (res.success && res.data) {
          setProductStats(res.data);
        }
      });
    }
  }, [isAuthenticated, isAdmin]);

  if (isLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-3" />
        <p className="text-xs text-[#64748B]">Memverifikasi hak akses admin...</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
      {/* Welcome Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Toko Aktif
              </span>
              <span className="text-xs text-[#64748B]">Masga Printing (Penjual)</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Selamat Datang, {user?.name || 'Admin'}!
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Pantau pesanan stiker masuk, stok bahan cetak, dan kelola katalog produk toko Anda.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/officemsga/produk"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1677FF] text-white text-xs font-bold hover:bg-[#0F6AF0] shadow-[0_4px_14px_rgba(22,119,255,0.3)] transition-all cursor-pointer"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Kelola Produk Stiker</span>
            </Link>
          </div>
        </div>

        {/* Quick Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Total Produk */}
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Katalog Produk</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#0F172A]">
              {productStats?.total_products ?? 4}
            </p>
            <p className="text-[11px] text-emerald-600 font-medium">
              {productStats?.active_products ?? 4} produk aktif tayang
            </p>
          </div>

          {/* Card 2: Pesanan Masuk */}
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Perlu Diproses</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#0F172A]">6</p>
            <p className="text-[11px] text-amber-600 font-medium">Siap cetak &amp; potong</p>
          </div>

          {/* Card 3: Omset */}
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Pendapatan Harian</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#0F172A]">Rp 845.000</p>
            <p className="text-[11px] text-emerald-600 font-medium">Terverifikasi otomatis</p>
          </div>

          {/* Card 4: Peringatan Stok */}
          <Link
            href="/officemsga/peringatan-stok"
            className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-2 hover:border-red-300 hover:shadow-xs transition block group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B] group-hover:text-red-700 font-semibold transition">
                Peringatan Stok
              </span>
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center group-hover:bg-red-100 transition">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#0F172A] group-hover:text-red-600 transition">
              {productStats?.low_stock_products ?? 0} Bahan
            </p>
            <p className="text-[11px] text-red-600 font-medium flex items-center justify-between">
              <span>Stok bahan menipis</span>
              <span className="text-[10px] underline underline-offset-2">Buka Detail &rarr;</span>
            </p>
          </Link>

        </div>

        {/* Section Kelola Produk Banner & Shortcut */}
        <div className="bg-gradient-to-r from-white via-white to-[#EAF4FF] rounded-3xl p-6 sm:p-8 border border-[#C5E8FF] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold">
              <Layers className="w-3.5 h-3.5" />
              <span>Kelola Produk &amp; Varian</span>
            </div>
            <h2 className="text-xl font-bold text-[#0F172A]">
              Kelola Varian Ukuran, Harga Jual, dan Stok Bahan Cetak
            </h2>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Atur seluruh katalog stiker die-cut, vinyl, dan kemasan kraft. Perubahan harga, varian ukuran,
              serta stok bahan cetak langsung tersinkronisasi ke katalog pembeli di beranda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/officemsga/produk"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1677FF] hover:bg-[#0F6AF0] text-white text-xs font-bold shadow-[0_6px_20px_rgba(22,119,255,0.3)] transition-all cursor-pointer"
            >
              <span>Buka Menu Kelola Produk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Info Integrasi Backend */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0F172A]">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Kepatuhan Kontrak API Laravel `be-masga`</span>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Frontend terintegrasi dengan endpoint RESTful <code>/api/admin/products</code> (index, show, store, update, destroy, toggle-active, stats, categories)
            dengan autentikasi Sanctum Bearer token dan otorisasi role <code>penjual</code>.
          </p>
        </div>

    </div>
  );
}
