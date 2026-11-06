'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import { Shield } from 'lucide-react';

export default function Footer() {
  const pathname = usePathname();

  // Sembunyikan footer di rute auth dan seluruh panel admin
  if (
    pathname === '/login' ||
    pathname === '/daftar' ||
    pathname === '/register' ||
    pathname.startsWith('/officemsga')
  ) {
    return null;
  }
  return (
    <footer className="mt-auto bg-white border-t border-[#E2E8F0] pt-12 pb-8 text-[#64748B] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-[#E2E8F0]">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <Logo size="md" />
            <p className="text-sm font-semibold text-[#0F172A] mt-2">
              Custom Sticker, Lebih Mudah, Lebih Dekat dengan Anda
            </p>
            <p className="text-xs leading-relaxed max-w-md text-[#64748B]">
              Platform pemesanan stiker label kemasan, die cut, dan kiss cut untuk UMKM Masga Printing.
              Proses cetak cepat, akurasi tinggi, dengan pengiriman ke seluruh Indonesia.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-[#1677FF] pt-1">
              <span>Modern</span>
              <span>•</span>
              <span>Friendly</span>
              <span>•</span>
              <span>Trusted</span>
            </div>
          </div>

          {/* Nav Links */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#0F172A] text-xs uppercase tracking-wider">Navigasi</h4>
            <ul className="space-y-1.5">
              <li>
                <Link href="/" className="hover:text-[#1677FF] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/#katalog" className="hover:text-[#1677FF] transition-colors">
                  Katalog Produk
                </Link>
              </li>
              <li>
                <a href="#cara-pesan" className="hover:text-[#1677FF] transition-colors">
                  Cara Pemesanan
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#1677FF] transition-colors">
                  Login Pembeli
                </Link>
              </li>
              <li>
                <Link href="/daftar" className="hover:text-[#1677FF] transition-colors">
                  Daftar Akun Baru
                </Link>
              </li>
            </ul>
          </div>

          {/* Admin & Support */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#0F172A] text-xs uppercase tracking-wider">Akses Khusus</h4>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/officemsga/login"
                  className="inline-flex items-center gap-1.5 text-[#1677FF] hover:underline font-semibold"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>Login Admin Penjual</span>
                </Link>
              </li>
              <li>
                <span className="text-[#94A3B8] block text-[11px] mt-1">
                  Khusus pengelola UMKM Masga Printing.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p>&copy; 2026 Masga Print Store. Hak Cipta Dilindungi Undang-Undang.</p>
        </div>
      </div>
    </footer>
  );
}

