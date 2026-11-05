'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/ui/Logo';
import {
  Shield,
  LogOut,
  Package,
  TrendingUp,
  Clock,
  AlertTriangle,
  Layers,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, isLoading, logout } = useAuth();

  // Route Guard: Proteksi akses admin — redirect ke /officemsga/login jika belum autentikasi
  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !isAdmin) {
        router.push('/officemsga/login');
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  if (isLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-3" />
        <p className="text-xs text-[#64748B]">Memverifikasi hak akses admin...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Admin Topbar */}
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Logo size="sm" clickable={false} />
              <span className="hidden sm:inline-block text-[#CBD5E1]">|</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                Panel Admin (Penjual)
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[#0F172A]">{user?.name}</p>
                <p className="text-[11px] text-[#64748B]">{user?.email}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  logout();
                  router.push('/officemsga/login');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Admin Dashboard Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        
        {/* Welcome Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                Aktif
              </span>
              <span className="text-xs text-[#64748B]">Toko: UMKM Masga Printing</span>
            </div>
            <h1 className="text-2xl font-bold text-[#0F172A]">
              Selamat Datang di Panel Kelola Toko
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Pantau pesanan stiker masuk, stok bahan cetak, dan laporan penjualan harian.
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lihat Toko Publik</span>
          </Link>
        </div>

        {/* Quick Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Pesanan Hari Ini</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center">
                <Package className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#0F172A]">18</p>
            <p className="text-[11px] text-emerald-600 font-medium">↑ +12% dibanding kemarin</p>
          </div>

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

          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#64748B]">Peringatan Stok</span>
              <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-[#0F172A]">1 Bahan</p>
            <p className="text-[11px] text-red-600 font-medium">Vinyl Doff menipis</p>
          </div>

        </div>

        {/* Feature Notice matching Roadmap */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-2xs">
          <div className="flex items-center gap-2 mb-3">
            <Layers className="w-5 h-5 text-[#1677FF]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Modul Manajemen Toko Masga Printing
            </h2>
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed max-w-2xl">
            Sistem autentikasi Admin (PPL-03-04) telah aktif dengan route guard terverifikasi.
            Modul pengelolaan produk (PPL-06) dan antrean pesanan per tab status (PPL-13)
            terhubung dengan kontrak API backend Laravel <code>be-masga</code>.
          </p>
        </div>

      </main>
    </div>
  );
}

