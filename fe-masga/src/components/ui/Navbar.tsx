'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { storeHolidayService } from '@/services/storeHolidayService';
import type { StoreHolidayStatus } from '@/types/storeHoliday';
import Logo from './Logo';
import {
  Search,
  ShoppingCart,
  User,
  LogOut,
  Package,
  Shield,
  Menu,
  X,
  Home,
  Layers,
  HelpCircle,
  CalendarClock,
} from 'lucide-react';

type ActiveSection = 'beranda' | 'katalog' | 'cara-pesan' | 'keranjang' | 'pesanan' | 'profil' | null;

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [homeSection, setHomeSection] = useState<'beranda' | 'katalog' | 'cara-pesan'>('beranda');
  const [holidayStatus, setHolidayStatus] = useState<StoreHolidayStatus | null>(null);

  // Refs untuk navigasi desktop guna menghitung posisi garis geser (sliding indicator)
  const berandaRef = React.useRef<HTMLAnchorElement>(null);
  const katalogRef = React.useRef<HTMLAnchorElement>(null);
  const caraPesanRef = React.useRef<HTMLAnchorElement>(null);
  const mobileMenuRef = React.useRef<HTMLDivElement>(null);
  const mobileMenuToggleRef = React.useRef<HTMLButtonElement>(null);
  const userDropdownRef = React.useRef<HTMLDivElement>(null);
  const isManualScrollingRef = React.useRef(false);
  const manualScrollTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const [indicatorStyle, setIndicatorStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0,
  });

  // Derive status aktif section secara reaktif
  const activeSection = React.useMemo<ActiveSection>(() => {
    if (pathname.startsWith('/produk')) return 'katalog';
    if (pathname === '/') return homeSection;
    if (pathname === '/keranjang') return 'keranjang';
    if (pathname.startsWith('/pesanan')) return 'pesanan';
    if (pathname.startsWith('/profil')) return 'profil';
    return null;
  }, [pathname, homeSection]);

  // Update posisi sliding indicator secara mulus saat activeSection berubah atau resize
  useEffect(() => {
    const updateIndicator = () => {
      let targetEl: HTMLAnchorElement | null = null;
      if (activeSection === 'beranda') targetEl = berandaRef.current;
      else if (activeSection === 'katalog') targetEl = katalogRef.current;
      else if (activeSection === 'cara-pesan') targetEl = caraPesanRef.current;

      if (targetEl) {
        setIndicatorStyle({
          left: targetEl.offsetLeft,
          width: targetEl.offsetWidth,
          opacity: 1,
        });
      } else {
        setIndicatorStyle((prev) => ({ ...prev, opacity: 0 }));
      }
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => {
      window.removeEventListener('resize', updateIndicator);
    };
  }, [activeSection]);

  // Cleanup timeout scroll manual saat unmount
  useEffect(() => {
    return () => {
      if (manualScrollTimeoutRef.current) {
        clearTimeout(manualScrollTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (
        event.target instanceof Node
        && !mobileMenuRef.current?.contains(event.target)
        && !mobileMenuToggleRef.current?.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePress);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!userDropdownOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (
        event.target instanceof Node
        && !userDropdownRef.current?.contains(event.target)
      ) {
        setUserDropdownOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('pointerdown', closeOnOutsidePress);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [userDropdownOpen]);

  useEffect(() => {
    if (
      pathname === '/login' ||
      pathname === '/daftar' ||
      pathname === '/register' ||
      pathname.startsWith('/officemsga')
    ) {
      return;
    }
    let active = true;
    void storeHolidayService.getPublicStatus().then((res) => {
      if (active && res.success && res.data) {
        setHolidayStatus(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  // Sinkronisasi event scroll & hash di halaman beranda
  useEffect(() => {
    if (pathname !== '/') return;

    const updateActiveOnHome = () => {
      if (isManualScrollingRef.current) return;

      const scrollY = window.scrollY;
      const katalogEl = document.getElementById('katalog');
      const caraPesanEl = document.getElementById('cara-pesan');
      const navOffset = 130;

      // Bagian paling atas (Hero)
      if (scrollY < 200) {
        setHomeSection('beranda');
        return;
      }

      // Bagian cara-pesan jika sudah terjangkau
      if (caraPesanEl) {
        const rect = caraPesanEl.getBoundingClientRect();
        if (rect.top <= navOffset) {
          setHomeSection('cara-pesan');
          return;
        }
      }

      // Bagian katalog
      if (katalogEl) {
        const rect = katalogEl.getBoundingClientRect();
        if (rect.top <= navOffset) {
          setHomeSection('katalog');
          return;
        }
      }

      setHomeSection('beranda');
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateActiveOnHome();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', updateActiveOnHome);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', updateActiveOnHome);
    };
  }, [pathname]);

  // Jangan render navbar publik di halaman auth terisolasi dan seluruh rute admin
  if (
    pathname === '/login' ||
    pathname === '/daftar' ||
    pathname === '/register' ||
    pathname.startsWith('/officemsga')
  ) {
    return null;
  }

  const lockManualScroll = () => {
    isManualScrollingRef.current = true;
    if (manualScrollTimeoutRef.current) {
      clearTimeout(manualScrollTimeoutRef.current);
    }
    manualScrollTimeoutRef.current = setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 850);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}#katalog`);
    }
  };

  const handleHomeClick = (e: React.MouseEvent) => {
    if (pathname === '/') {
      e.preventDefault();
      setHomeSection('beranda');
      lockManualScroll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.location.hash) {
        window.history.pushState(null, '', '/');
      }
    }
  };

  const handleKatalogClick = (e: React.MouseEvent) => {
    if (pathname === '/') {
      e.preventDefault();
      setHomeSection('katalog');
      lockManualScroll();
      const el = document.getElementById('katalog');
      if (el) {
        const navOffset = 80;
        const targetY = el.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      }
      window.history.pushState(null, '', '/#katalog');
    }
  };

  const handleCaraPesanClick = (e: React.MouseEvent) => {
    if (pathname === '/') {
      e.preventDefault();
      setHomeSection('cara-pesan');
      lockManualScroll();
      const el = document.getElementById('cara-pesan');
      if (el) {
        const navOffset = 80;
        const targetY = el.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
      }
      window.history.pushState(null, '', '/#cara-pesan');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-2xs">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          
          {/* 1. Left: Logo Brand */}
          <div className="shrink-0 flex items-center">
            <Logo size="md" className="[&_span]:hidden md:[&_span]:inline" />
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="relative flex min-w-0 flex-1 items-center md:hidden"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari produk"
              className="w-full min-w-0 rounded-full border border-slate-300 bg-[#F8FAFC] py-2 pl-3 pr-9 text-xs text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1183BA] focus:bg-white focus:ring-2 focus:ring-[#1183BA]/15"
              aria-label="Cari produk"
            />
            <button
              type="submit"
              className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-full text-[#64748B] transition hover:text-[#1183BA]"
              aria-label="Cari produk stiker"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* 2. Navigation Menu Links (Desktop) */}
          <nav className="relative hidden md:flex items-center gap-8 text-sm font-medium">
            <Link
              ref={berandaRef}
              href="/"
              onClick={handleHomeClick}
              className={`py-2 transition-colors duration-200 hover:text-[#1183BA] cursor-pointer ${
                activeSection === 'beranda'
                  ? 'text-[#1183BA] font-bold'
                  : 'text-[#64748B]'
              }`}
            >
              Beranda
            </Link>

            <Link
              ref={katalogRef}
              href="/#katalog"
              onClick={handleKatalogClick}
              className={`py-2 transition-colors duration-200 hover:text-[#1183BA] cursor-pointer ${
                activeSection === 'katalog'
                  ? 'text-[#1183BA] font-bold'
                  : 'text-[#64748B]'
              }`}
            >
              Katalog
            </Link>

            <Link
              ref={caraPesanRef}
              href="/#cara-pesan"
              onClick={handleCaraPesanClick}
              className={`py-2 transition-colors duration-200 hover:text-[#1183BA] cursor-pointer ${
                activeSection === 'cara-pesan'
                  ? 'text-[#1183BA] font-bold'
                  : 'text-[#64748B]'
              }`}
            >
              Cara Pesan
            </Link>

            {/* Smooth Sliding Underline Bar */}
            <span
              className="absolute bottom-0 h-[2.5px] bg-[#1183BA] rounded-full pointer-events-none transition-all duration-300 ease-out"
              style={{
                left: `${indicatorStyle.left}px`,
                width: `${indicatorStyle.width}px`,
                opacity: indicatorStyle.opacity,
              }}
            />
          </nav>

          {/* 3. Search Bar (Center / Right) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center flex-1 max-w-xs relative"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk..."
              className="w-full rounded-full border border-slate-300 bg-[#F8FAFC] py-2 pl-4 pr-10 text-xs text-[#0F172A] transition-all placeholder:text-[#94A3B8] hover:bg-[#F1F5F9] focus:border-[#1183BA] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#1183BA]/20 sm:text-sm"
            />
            <button
              type="submit"
              className="absolute right-3 text-[#94A3B8] hover:text-[#1183BA] transition-colors cursor-pointer"
              aria-label="Cari produk stiker"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* 4. Right: Cart Icon & Auth Action */}
          <div className="flex items-center gap-1.5 sm:gap-4">
            {/* Cart Icon with Red Badge */}
            <Link
              href="/keranjang"
              className="relative p-2.5 text-[#0F172A] hover:text-[#1183BA] transition-colors rounded-full hover:bg-[#E7F8FF] cursor-pointer"
              aria-label="Keranjang belanja stiker"
            >
              <ShoppingCart className="w-5 h-5" />
              {mounted && totalCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-[#EF4444] text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-xs">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </Link>

            {/* Auth Button (Masuk or User Dropdown) */}
            {mounted && isAuthenticated && user ? (
              <div ref={userDropdownRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E7F8FF] hover:bg-[#C5E8FF]/60 border border-[#9ED9FF] text-[#1183BA] font-semibold text-xs transition-colors cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-[#1183BA] text-white flex items-center justify-center text-xs font-bold">
                    {user.profile_photo_url || user.profile_photo_path ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={user.profile_photo_url || user.profile_photo_path || ''} alt="" className="h-full w-full rounded-full object-cover" />
                    ) : user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[100px] truncate">{user.name}</span>
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#E2E8F0]">
                      <p className="text-xs font-semibold text-[#0F172A] truncate">{user.name}</p>
                      <p className="text-[11px] text-[#64748B] truncate">{user.email}</p>
                    </div>

                    <Link
                      href="/profil"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#0F172A] hover:bg-[#F8FAFC]"
                    >
                      <User className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Profil Saya</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/officemsga"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-xs text-[#1183BA] hover:bg-[#E7F8FF] font-medium"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        <span>Panel Admin</span>
                      </Link>
                    )}

                    <Link
                      href="/pesanan"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs text-[#0F172A] hover:bg-[#F8FAFC]"
                    >
                      <Package className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Riwayat Pesanan</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-full bg-[#1183BA] px-4 py-2 text-xs font-semibold text-white shadow-[0_4px_14px_rgba(17,131,186,0.3)] transition-all hover:bg-[#0F73A5] hover:shadow-[0_6px_20px_rgba(17,131,186,0.4)] sm:px-6 sm:py-2.5 sm:text-sm"
              >
                Masuk
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              ref={mobileMenuToggleRef}
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="md:hidden p-2 text-[#64748B] hover:text-[#0F172A] rounded-xl hover:bg-[#F1F5F9] transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div ref={mobileMenuRef} className="md:hidden border-t border-[#E2E8F0] py-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col gap-1 text-sm font-medium">
              <Link
                href="/"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleHomeClick(e);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                  activeSection === 'beranda'
                    ? 'bg-[#E7F8FF] text-[#1183BA] font-bold border-l-4 border-[#1183BA]'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>Beranda</span>
              </Link>

              <Link
                href="/#katalog"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleKatalogClick(e);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                  activeSection === 'katalog'
                    ? 'bg-[#E7F8FF] text-[#1183BA] font-bold border-l-4 border-[#1183BA]'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Katalog</span>
              </Link>

              <Link
                href="/#cara-pesan"
                onClick={(e) => {
                  setMobileMenuOpen(false);
                  handleCaraPesanClick(e);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                  activeSection === 'cara-pesan'
                    ? 'bg-[#E7F8FF] text-[#1183BA] font-bold border-l-4 border-[#1183BA]'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>Cara Pesan</span>
              </Link>

              <Link
                href="/keranjang"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all ${
                  pathname === '/keranjang'
                    ? 'bg-[#E7F8FF] text-[#1183BA] font-bold border-l-4 border-[#1183BA]'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <ShoppingCart className="w-4 h-4" />
                  <span>Keranjang Belanja</span>
                </span>
                {mounted && totalCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-[#EF4444] text-white rounded-full">
                    {totalCount}
                  </span>
                )}
              </Link>

              {mounted && isAuthenticated && user && (
                <>
                  <div className="my-1 border-t border-[#F1F5F9]" />

                  <Link
                    href="/pesanan"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                      pathname.startsWith('/pesanan')
                        ? 'bg-[#E7F8FF] text-[#1183BA] font-bold border-l-4 border-[#1183BA]'
                        : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    <span>Riwayat Pesanan</span>
                  </Link>

                  <Link
                    href="/profil"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all ${
                      pathname.startsWith('/profil')
                        ? 'bg-[#E7F8FF] text-[#1183BA] font-bold border-l-4 border-[#1183BA]'
                        : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1183BA] text-[11px] font-bold text-white">
                      {user.profile_photo_url || user.profile_photo_path ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={user.profile_photo_url || user.profile_photo_path || ''} alt="" className="h-full w-full object-cover" />
                      ) : user.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0 truncate">Profil Saya ({user.name})</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      href="/officemsga"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[#1183BA] bg-[#E7F8FF]/70 font-semibold hover:bg-[#E7F8FF] transition-all"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Panel Admin</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-red-600 hover:text-red-700 hover:bg-red-50 font-medium transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar</span>
                  </button>
                </>
              )}
            </nav>
          </div>
        )}
      </div>

      {holidayStatus?.is_holiday && (
        <div
          role="status"
          className="border-t border-amber-200 bg-amber-50 px-4 py-2 text-amber-900"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center text-xs font-medium">
            <CalendarClock className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Toko Sedang Libur:</strong>{' '}
              {holidayStatus.effective_message ||
                holidayStatus.holiday_message ||
                'Pesanan baru sementara tidak dapat diproses hingga toko buka kembali.'}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
