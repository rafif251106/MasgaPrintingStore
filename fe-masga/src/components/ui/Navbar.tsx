'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import Logo from './Logo';
import { Search, ShoppingCart, User, LogOut, Package, Shield, Menu, X } from 'lucide-react';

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

  // Jangan render navbar publik di halaman auth terisolasi dan seluruh rute admin
  if (
    pathname === '/login' ||
    pathname === '/daftar' ||
    pathname === '/register' ||
    pathname.startsWith('/officemsga')
  ) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}#katalog`);
    }
  };

  const isHomeActive = pathname === '/';
  const isKatalogActive = pathname.startsWith('/katalog');

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* 1. Left: Logo Brand */}
          <div className="shrink-0 flex items-center">
            <Logo size="md" />
          </div>

          {/* 2. Navigation Menu Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748B]">
            <Link
              href="/"
              className={`relative py-2 transition-colors hover:text-[#1183BA] ${
                isHomeActive ? 'text-[#1183BA] font-semibold' : ''
              }`}
            >
              Beranda
              {isHomeActive && (
                <span className="absolute bottom-0 left-0 w-full h-[2.5px] bg-[#1183BA] rounded-full" />
              )}
            </Link>

            <Link
              href="/#katalog"
              className={`relative py-2 transition-colors hover:text-[#1183BA] ${
                isKatalogActive ? 'text-[#1183BA] font-semibold' : ''
              }`}
            >
              Katalog
            </Link>

            <a
              href="#cara-pesan"
              className="py-2 transition-colors hover:text-[#1183BA]"
            >
              Cara Pesan
            </a>
          </nav>

          {/* 3. Search Bar (Center / Right) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden sm:flex items-center flex-1 max-w-xs relative"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari produk..."
              className="w-full pl-4 pr-10 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] focus:bg-white text-xs sm:text-sm text-[#0F172A] rounded-full border border-[#E2E8F0] focus:border-[#1183BA] focus:outline-hidden focus:ring-2 focus:ring-[#1183BA]/20 transition-all placeholder:text-[#94A3B8]"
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
          <div className="flex items-center gap-4">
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
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E7F8FF] hover:bg-[#C5E8FF]/60 border border-[#9ED9FF] text-[#1183BA] font-semibold text-xs transition-colors cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-[#1183BA] text-white flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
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
                      href="/#riwayat"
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
                className="px-6 py-2.5 bg-[#1183BA] hover:bg-[#0F73A5] text-white font-semibold text-sm rounded-full shadow-[0_4px_14px_rgba(17,131,186,0.3)] hover:shadow-[0_6px_20px_rgba(17,131,186,0.4)] transition-all"
              >
                Masuk
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#64748B] hover:text-[#0F172A]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Nav */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E2E8F0] py-4 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk..."
                className="w-full pl-4 pr-10 py-2 text-xs rounded-full bg-[#F8FAFC] border border-[#E2E8F0]"
              />
              <button type="submit" className="absolute right-3 top-2.5 text-[#94A3B8]">
                <Search className="w-4 h-4" />
              </button>
            </form>

            <nav className="flex flex-col gap-2 text-sm font-medium text-[#64748B]">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 text-[#1183BA] font-semibold"
              >
                Beranda
              </Link>
              <Link
                href="/#katalog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#1183BA]"
              >
                Katalog
              </Link>
              <Link
                href="/keranjang"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#1183BA] flex items-center justify-between"
              >
                <span>Keranjang Belanja</span>
                {mounted && totalCount > 0 && (
                  <span className="px-2 py-0.5 text-[11px] font-bold bg-[#EF4444] text-white rounded-full">
                    {totalCount}
                  </span>
                )}
              </Link>
              {mounted && isAuthenticated && user && (
                <>
                  <Link
                    href="/#riwayat"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#1183BA]"
                  >
                    Riwayat Pesanan
                  </Link>
                  <Link
                    href="/profil"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 hover:text-[#1183BA]"
                  >
                    Profil Saya ({user.name})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="py-1 text-left text-red-600 hover:text-red-700"
                  >
                    Keluar
                  </button>
                </>
              )}
              <a
                href="#cara-pesan"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 hover:text-[#1183BA]"
              >
                Cara Pesan
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
