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
  Bell,
  Check,
  LoaderCircle,
  CalendarDays,
} from 'lucide-react';
import { incomingOrderNotificationService, type IncomingOrderNotification } from '@/services/incomingOrderNotificationService';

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
    name: 'Pengaturan Toko',
    href: '/officemsga/pengaturan-toko',
    icon: CalendarDays,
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
  const { user, token, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [incomingNotificationsOpen, setIncomingNotificationsOpen] = useState(false);
  const [incomingNotifications, setIncomingNotifications] = useState<IncomingOrderNotification[]>([]);
  const [unreadIncomingCount, setUnreadIncomingCount] = useState(0);
  const [loadingIncomingNotifications, setLoadingIncomingNotifications] = useState(false);
  const [updatingNotificationId, setUpdatingNotificationId] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;

    const refreshUnreadCount = async () => {
      const response = await incomingOrderNotificationService.unreadCount(token);
      if (active && response.success && response.data !== undefined) {
        setUnreadIncomingCount(response.data);
      }
    };

    void refreshUnreadCount();
    const intervalId = window.setInterval(refreshUnreadCount, 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [token]);

  const loadIncomingNotifications = async () => {
    if (!token) return;
    setLoadingIncomingNotifications(true);
    const [listResponse, countResponse] = await Promise.all([
      incomingOrderNotificationService.list(token),
      incomingOrderNotificationService.unreadCount(token),
    ]);
    if (listResponse.success && listResponse.data) setIncomingNotifications(listResponse.data);
    if (countResponse.success && countResponse.data !== undefined) setUnreadIncomingCount(countResponse.data);
    setLoadingIncomingNotifications(false);
  };

  const toggleIncomingNotifications = () => {
    const nextOpen = !incomingNotificationsOpen;
    setIncomingNotificationsOpen(nextOpen);
    if (nextOpen) void loadIncomingNotifications();
  };

  const openIncomingOrder = async (notification: IncomingOrderNotification) => {
    if (token && !notification.is_read) {
      setUpdatingNotificationId(notification.id);
      const response = await incomingOrderNotificationService.markAsRead(notification.id, token);
      if (response.success) {
        setIncomingNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, is_read: true } : item));
        setUnreadIncomingCount((count) => Math.max(0, count - 1));
      }
      setUpdatingNotificationId(null);
    }
    setIncomingNotificationsOpen(false);
    setMobileOpen(false);
    router.push('/officemsga/pesanan');
  };

  const markAllIncomingAsRead = async () => {
    if (!token || unreadIncomingCount === 0) return;
    setUpdatingNotificationId(-1);
    const response = await incomingOrderNotificationService.markAllAsRead(token);
    if (response.success) {
      setIncomingNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
      setUnreadIncomingCount(0);
    }
    setUpdatingNotificationId(null);
  };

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
      <div className="lg:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] px-4 py-2.5 flex items-center justify-between shadow-2xs">
        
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

          {/* Logo Brand & Label */}
          <div className="flex items-center gap-2">
            <Logo size="sm" clickable={false} />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-[#0F172A] leading-tight">Masga Admin</span>
              <span className="text-[10px] text-[#64748B]">Panel Pengelola</span>
            </div>
          </div>
        </div>

        {/* Right Status Badge & Logout Shortcut */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>Aktif</span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-red-600 bg-red-50 hover:bg-red-100 active:scale-95 transition-all cursor-pointer"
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
                className={`flex items-center justify-between px-4 py-3 sm:py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 active:scale-[0.98] ${
                  active
                    ? 'bg-gradient-to-r from-[#1677FF] to-[#2589FF] text-white shadow-[0_4px_16px_rgba(22,119,255,0.3)] ring-1 ring-white/20'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#64748B]'}`} />
                  <span className="text-xs tracking-tight">{item.name}</span>
                </div>
                {active ? (
                  <span className="w-2 h-2 rounded-full bg-white shadow-xs shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                )}
              </Link>
            );
          })}

          <div className="pt-2">
            <button
              type="button"
              onClick={toggleIncomingNotifications}
              aria-expanded={incomingNotificationsOpen}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                incomingNotificationsOpen
                  ? 'bg-[#EAF4FF] text-[#1677FF] ring-1 ring-[#C5E8FF]'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]/80'
              }`}
            >
              <span className="flex items-center gap-3">
                <Bell className={`w-4 h-4 ${unreadIncomingCount > 0 ? 'text-[#1677FF]' : ''}`} />
                <span>Notifikasi Pesanan</span>
              </span>
              {unreadIncomingCount > 0 && (
                <span className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                  </span>
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                    {unreadIncomingCount > 99 ? '99+' : unreadIncomingCount}
                  </span>
                </span>
              )}
            </button>

            {incomingNotificationsOpen && (
              <div className="mt-2 rounded-2xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-[#F1F5F9]">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-[#64748B]">Pesanan Terbaru</span>
                  <button
                    type="button"
                    onClick={markAllIncomingAsRead}
                    disabled={unreadIncomingCount === 0 || updatingNotificationId !== null}
                    className="text-[10px] font-semibold text-[#1677FF] hover:underline disabled:text-[#94A3B8] disabled:no-underline"
                  >
                    Tandai semua dibaca
                  </button>
                </div>
                {loadingIncomingNotifications ? (
                  <div className="flex items-center justify-center gap-2 p-5 text-xs text-[#64748B]">
                    <LoaderCircle className="w-4 h-4 animate-spin" /> Memuat notifikasi...
                  </div>
                ) : incomingNotifications.length === 0 ? (
                  <p className="p-4 text-center text-xs text-[#64748B]">Belum ada notifikasi pesanan masuk.</p>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F9]">
                    {incomingNotifications.map((notification) => (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() => void openIncomingOrder(notification)}
                        disabled={updatingNotificationId === notification.id}
                        className={`w-full text-left px-3 py-3 hover:bg-[#F8FAFC] disabled:opacity-60 ${notification.is_read ? 'bg-white' : 'bg-[#F0F7FF]'}`}
                      >
                        <span className="flex items-start gap-2">
                          <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${notification.is_read ? 'bg-transparent border border-[#CBD5E1]' : 'bg-[#1677FF]'}`} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[11px] font-bold text-[#0F172A] truncate">
                              {notification.order?.order_number || notification.title}
                            </span>
                            <span className="mt-0.5 block text-[10px] leading-relaxed text-[#64748B] line-clamp-2">
                              {notification.message}
                            </span>
                            {notification.created_at && (
                              <span className="mt-1 block text-[9px] text-[#94A3B8]">
                                {new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(notification.created_at))}
                              </span>
                            )}
                          </span>
                          {updatingNotificationId === notification.id ? (
                            <LoaderCircle className="w-3.5 h-3.5 animate-spin text-[#1677FF]" />
                          ) : notification.is_read ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : null}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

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
