'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/ui/Logo';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  BarChart3,
  ExternalLink,
  LogOut,
  Shield,
  Menu,
  X,
  Store,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  isUpcoming?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    name: 'Ringkasan Toko',
    href: '/officemsga',
    icon: LayoutDashboard,
  },
  {
    name: 'Kelola Produk',
    href: '/officemsga/produk',
    icon: Package,
  },
  {
    name: 'Peringatan Stok',
    href: '/officemsga/peringatan-stok',
    icon: AlertTriangle,
  },
  {
    name: 'Pesanan Masuk',
    href: '/officemsga/pesanan',
    icon: ShoppingBag,
    badge: 'Segera Hadir',
    isUpcoming: true,
  },
  {
    name: 'Laporan Penjualan',
    href: '/officemsga/laporan',
    icon: BarChart3,
    badge: 'Segera Hadir',
    isUpcoming: true,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Kunci scroll body saat sidebar mobile terbuka
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    router.push('/officemsga/login');
  };

  const isActiveRoute = (href: string) => {
    if (href === '/officemsga') {
      return pathname === '/officemsga';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* ========================================================= */}
      {/* 1. MOBILE TOP APP BAR (Sticky, clean & touch-friendly)    */}
      {/* ========================================================= */}
      <div className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 py-3 flex items-center justify-between shadow-2xs">
        
        {/* Burger Button & Logo */}
        <div className="flex items-center gap-3">
          {/* Tombol Burger Touch-Friendly (min 44x44px target) */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="w-11 h-11 flex items-center justify-center rounded-2xl bg-[#F8FAFC] active:bg-[#EAF4FF] active:scale-95 border border-[#E2E8F0] text-[#0F172A] hover:text-[#1677FF] hover:border-[#9ED9FF] transition-all cursor-pointer shadow-2xs"
            aria-label="Buka navigasi menu admin"
            title="Buka menu"
          >
            <Menu className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Logo Brand M */}
          <div className="flex items-center">
            <Logo size="sm" clickable={false} />
          </div>
        </div>

        {/* Right Admin Badge & Logout Shortcut */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-[11px] font-bold border border-[#C5E8FF]">
            <Shield className="w-3 h-3" />
            <span>Admin</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-red-600 bg-red-50 hover:bg-red-100 active:scale-95 transition-all"
            title="Keluar dari akun admin"
            aria-label="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* ========================================================= */}
      {/* 2. MOBILE BACKDROP OVERLAY                                */}
      {/* ========================================================= */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs transition-opacity duration-300 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ========================================================= */}
      {/* 3. SIDEBAR CONTAINER (Desktop Fixed & Mobile Slide-in)   */}
      {/* ========================================================= */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 sm:w-80 lg:w-64 bg-white border-r border-[#E2E8F0] flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:shadow-none'
        }`}
      >
        {/* Top Brand Header */}
        <div className="p-5 border-b border-[#F1F5F9] flex items-center justify-between bg-gradient-to-r from-white to-[#F8FAFC]">
          <div>
            <Logo size="md" clickable={false} />
            <div className="inline-flex items-center gap-1.5 mt-2 px-2 py-0.5 rounded-full bg-[#EAF4FF] text-[10px] font-bold text-[#1677FF] border border-[#C5E8FF]">
              <Shield className="w-3 h-3" />
              <span>Panel Pengelola Toko</span>
            </div>
          </div>

          {/* Tombol Tutup Silang di Mobile (Lega untuk di-tap) */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] active:scale-95 transition-all"
            aria-label="Tutup menu navigasi"
          >
            <X className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Navigation Items (Touch-Friendly Padding & Feedback) */}
        <div className="p-3.5 sm:p-4 flex-1 overflow-y-auto space-y-1.5">
          <p className="px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
            Menu Utama
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);

            if (item.isUpcoming) {
              return (
                <div
                  key={item.href}
                  className="flex items-center justify-between px-4 py-3 sm:py-2.5 rounded-2xl text-xs font-medium text-[#94A3B8] opacity-75 cursor-not-allowed select-none"
                  title="Fitur ini akan segera hadir dalam pembaruan berikutnya"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] font-bold bg-[#F1F5F9] text-[#64748B] px-2 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between px-4 py-3.5 sm:py-2.5 rounded-2xl text-xs font-bold transition-all active:scale-[0.98] ${
                  active
                    ? 'bg-[#1677FF] text-white shadow-[0_4px_16px_rgba(22,119,255,0.3)]'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="text-xs sm:text-xs tracking-tight">{item.name}</span>
                </div>
                {active ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                )}
              </Link>
            );
          })}

          {/* Shortcut Toko Publik */}
          <div className="pt-4 mt-4 border-t border-[#F1F5F9] space-y-1">
            <p className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
              Toko Publik
            </p>
            <Link
              href="/"
              target="_blank"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between px-4 py-3 sm:py-2 rounded-2xl text-xs font-medium text-[#64748B] hover:text-[#1677FF] hover:bg-[#EAF4FF] transition-all active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <Store className="w-4 h-4 shrink-0" />
                <span>Lihat Beranda Toko</span>
              </div>
              <ExternalLink className="w-3.5 h-3.5 opacity-60 shrink-0" />
            </Link>
          </div>
        </div>

        {/* User Card & Logout Bottom */}
        <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC]/90">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1677FF] to-[#22A6FF] text-white flex items-center justify-center text-sm font-bold shadow-xs shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#0F172A] truncate">
                {user?.name || 'Admin Penjual'}
              </p>
              <p className="text-[11px] text-[#64748B] truncate">
                {user?.email || 'admin@masgaprinting.test'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 active:scale-[0.98] transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Keluar dari Panel</span>
          </button>
        </div>

      </aside>
    </>
  );
}
