'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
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
  Menu,
  X,
  Store,
  ChevronRight,
  AlertTriangle,
  Bell,
  Check,
  LoaderCircle,
  CalendarDays,
  Tag,
  Mail,
  Users,
} from 'lucide-react';
import { incomingOrderNotificationService, type IncomingOrderNotification } from '@/services/incomingOrderNotificationService';

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  {
    name: 'Ringkasan',
    href: '/officemsga',
    icon: LayoutDashboard,
  },
  {
    name: 'Produk',
    href: '/officemsga/produk',
    icon: Package,
  },
  {
    name: 'Pengaturan toko',
    href: '/officemsga/pengaturan-toko',
    icon: CalendarDays,
  },
  {
    name: 'Stok menipis',
    href: '/officemsga/peringatan-stok',
    icon: AlertTriangle,
  },
  {
    name: 'Pesanan',
    href: '/officemsga/pesanan',
    icon: ShoppingBag,
  },
  {
    name: 'Pelanggan',
    href: '/officemsga/pelanggan',
    icon: Users,
  },
  { name: 'Diskon otomatis', href: '/officemsga/diskon', icon: Tag },
  { name: 'Email pelanggan', href: '/officemsga/email', icon: Mail },
  { name: 'Laporan', href: '/officemsga/laporan', icon: BarChart3 },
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
  const [incomingNotificationError, setIncomingNotificationError] = useState('');
  const highestIncomingNotificationId = useRef<number | null>(null);
  const [desktopNotificationSlot, setDesktopNotificationSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setDesktopNotificationSlot(document.getElementById('admin-navbar-actions'));
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;

    const refreshIncomingNotifications = async () => {
      const [listResponse, countResponse] = await Promise.all([
        incomingOrderNotificationService.list(token),
        incomingOrderNotificationService.unreadCount(token),
      ]);

      if (!active) return;
      if (listResponse.success && listResponse.data) {
        const notifications = listResponse.data;
        const latestId = notifications.reduce((latest, item) => Math.max(latest, item.id), 0);
        const previousId = highestIncomingNotificationId.current;

        if (previousId === null) {
          highestIncomingNotificationId.current = latestId;
        } else if (latestId > previousId) {
          highestIncomingNotificationId.current = latestId;
          const newlyCreated = notifications
            .filter((item) => item.id > previousId)
            .sort((first, second) => first.id - second.id);

          if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'granted') {
            newlyCreated.forEach((item) => {
              const notice = new window.Notification(item.title, {
                body: item.message,
                icon: '/favicon.ico',
                tag: `masga-order-${item.order_id ?? item.id}`,
              });
              notice.onclick = () => {
                window.focus();
                router.push('/officemsga/pesanan');
                notice.close();
              };
            });
          }
        }

        setIncomingNotifications(notifications);
        setIncomingNotificationError('');
      } else {
        setIncomingNotificationError(listResponse.error || 'Notifikasi pesanan gagal dimuat.');
      }

      if (countResponse.success && countResponse.data !== undefined) {
        setUnreadIncomingCount(countResponse.data);
      }
    };

    void refreshIncomingNotifications();
    const intervalId = window.setInterval(refreshIncomingNotifications, 20_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [token, router]);

  const loadIncomingNotifications = async () => {
    if (!token) return;
    setLoadingIncomingNotifications(true);
    const [listResponse, countResponse] = await Promise.all([
      incomingOrderNotificationService.list(token),
      incomingOrderNotificationService.unreadCount(token),
    ]);
    if (listResponse.success && listResponse.data) {
      setIncomingNotifications(listResponse.data);
      setIncomingNotificationError('');
    } else {
      setIncomingNotificationError(listResponse.error || 'Notifikasi pesanan gagal dimuat.');
    }
    if (countResponse.success && countResponse.data !== undefined) setUnreadIncomingCount(countResponse.data);
    setLoadingIncomingNotifications(false);
  };

  const toggleIncomingNotifications = () => {
    const nextOpen = !incomingNotificationsOpen;
    setIncomingNotificationsOpen(nextOpen);
    if (nextOpen) {
      if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
        void window.Notification.requestPermission();
      }
      void loadIncomingNotifications();
    }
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

  const renderIncomingNotificationsDropdown = (className: string) => (
    <div className={`${className} overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-lg`}>
      <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-3">
        <span className="text-xs font-bold uppercase tracking-wide text-[#64748B]">Pesanan Terbaru</span>
        <button
          type="button"
          onClick={markAllIncomingAsRead}
          disabled={unreadIncomingCount === 0 || updatingNotificationId !== null}
          className="text-xs font-semibold text-[#1677FF] hover:underline disabled:text-[#94A3B8] disabled:no-underline"
        >
          Tandai semua dibaca
        </button>
      </div>
      {loadingIncomingNotifications ? (
        <div className="flex items-center justify-center gap-2 p-5 text-xs text-[#64748B]"><LoaderCircle className="h-4 w-4 animate-spin" />Memuat notifikasi...</div>
      ) : incomingNotificationError ? (
        <p role="alert" className="p-4 text-center text-xs text-red-600">{incomingNotificationError}</p>
      ) : incomingNotifications.length === 0 ? (
        <p className="p-4 text-center text-xs text-[#64748B]">Belum ada notifikasi pesanan masuk.</p>
      ) : (
        <div className="max-h-80 divide-y divide-[#F1F5F9] overflow-y-auto">
          {incomingNotifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => void openIncomingOrder(notification)}
              disabled={updatingNotificationId === notification.id}
              className={`w-full px-4 py-3 text-left hover:bg-[#F8FAFC] disabled:opacity-60 ${notification.is_read ? 'bg-white' : 'bg-[#F0F7FF]'}`}
            >
              <span className="flex items-start gap-2">
                <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${notification.is_read ? 'border border-[#CBD5E1]' : 'bg-[#1677FF]'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-[#0F172A]">{notification.order?.order_number || notification.title}</span>
                  <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-[#64748B]">{notification.message}</span>
                  {notification.created_at && <span className="mt-1 block text-[10px] text-[#94A3B8]">{new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(notification.created_at))}</span>}
                </span>
                {updatingNotificationId === notification.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin text-[#1677FF]" /> : notification.is_read ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : null}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* ========================================================= */}
      {/* 1. MOBILE TOP APP BAR (Sticky, clean & touch-friendly)    */}
      {/* ========================================================= */}
      <div className="lg:hidden sticky top-0 z-40 h-14 bg-white border-b border-[#E2E8F0] px-4 flex items-center justify-between">
        
        {/* Burger Button & Logo */}
        <div className="flex items-center gap-3">
          {/* Tombol Burger Touch-Friendly (min 44x44px target) */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] hover:bg-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-[#1677FF]"
            aria-label="Buka navigasi menu admin"
            title="Buka menu"
          >
            <Menu className="w-5 h-5 stroke-[2.2]" />
          </button>

          {/* Logo Brand & Label */}
          <div className="flex items-center gap-2">
            <Logo size="sm" showText={false} clickable={false} />
            <span className="text-xs font-bold text-[#0F172A] tracking-tight">Admin Panel</span>
          </div>
        </div>

        <button type="button" onClick={toggleIncomingNotifications} className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#334155] hover:bg-[#F1F5F9]" aria-label="Notifikasi pesanan">
          <Bell className="h-5 w-5" />
          {unreadIncomingCount > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />}
        </button>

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
        className={`fixed top-0 bottom-0 left-0 z-50 w-[min(18rem,calc(100vw-2rem))] lg:w-64 bg-white border-r border-[#E2E8F0] flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:shadow-none'
        }`}
      >
        {/* Top Brand Header */}
        <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo size="md" showText={false} clickable={false} />
            <div className="flex flex-col">
              <span className="text-xs font-black text-[#0F172A] leading-tight">Masga Printing</span>
              <span className="text-[10px] font-bold text-[#1677FF] uppercase tracking-wider">Admin Panel</span>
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
          <p className="px-3 py-2 text-[11px] font-medium text-[#94A3B8]">
            Toko
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`} />
                  <span>{item.name}</span>
                </div>
                {active ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8] shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
                )}
              </Link>
            );
          })}

          <div className="mt-4 border-t border-[#F1F5F9] pt-4">
            <p className="px-3 py-1.5 text-[11px] font-medium text-[#94A3B8]">Tautan</p>
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between rounded-2xl px-4 py-3 text-xs font-medium text-[#64748B] transition-all hover:bg-[#EAF4FF] hover:text-[#1677FF] active:scale-[0.98]"
            >
              <span className="flex items-center gap-3">
                <Store className="h-4 w-4 shrink-0" />
                <span>Lihat Beranda Toko</span>
              </span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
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
              {user?.email && <p className="truncate text-[11px] text-[#64748B]">{user.email}</p>}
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

      {/* The desktop control is rendered inside the navbar's normal layout slot. */}
      {desktopNotificationSlot && createPortal(
        <div className="relative flex h-14 items-center">
          <button
            type="button"
            onClick={toggleIncomingNotifications}
            aria-expanded={incomingNotificationsOpen}
            aria-label="Notifikasi pesanan"
            title="Notifikasi pesanan"
            className={`relative flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors ${incomingNotificationsOpen ? 'bg-[#EFF6FF] text-[#1677FF]' : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#1677FF]'}`}
          >
            <Bell className="h-4 w-4" />
            <span>Notifikasi Pesanan</span>
            {unreadIncomingCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unreadIncomingCount > 99 ? '99+' : unreadIncomingCount}</span>}
          </button>
          {incomingNotificationsOpen && renderIncomingNotificationsDropdown('absolute right-0 top-full z-[60] mt-1 w-[min(24rem,calc(100vw-1.5rem))]')}
        </div>,
        desktopNotificationSlot
      )}

      {incomingNotificationsOpen && renderIncomingNotificationsDropdown('fixed right-3 top-[3.75rem] z-[60] w-[min(24rem,calc(100vw-1.5rem))] sm:right-4 lg:hidden')}
    </>
  );
}
