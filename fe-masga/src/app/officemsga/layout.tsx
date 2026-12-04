'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';

export default function OfficemsgaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Jika di halaman login admin (/officemsga/login), jangan tampilkan sidebar
  if (pathname === '/officemsga/login') {
    return <>{children}</>;
  }

  const getPageTitle = (path: string) => {
    if (path === '/officemsga') return 'Ringkasan';
    if (path.startsWith('/officemsga/produk')) return 'Produk';
    if (path.startsWith('/officemsga/pesanan')) return 'Pesanan';
    if (path.startsWith('/officemsga/pelanggan')) return 'Pelanggan';
    if (path.startsWith('/officemsga/peringatan-stok')) return 'Stok';
    if (path.startsWith('/officemsga/pengaturan-toko')) return 'Pengaturan toko';
    if (path.startsWith('/officemsga/laporan')) return 'Laporan';
    if (path.startsWith('/officemsga/diskon')) return 'Diskon';
    if (path.startsWith('/officemsga/email')) return 'Email pelanggan';
    return 'Panel admin';
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 1. Clean Left Sidebar */}
      <AdminSidebar />

      {/* 2. Main Content Area */}
      <div className="min-w-0 w-full overflow-x-hidden lg:pl-64 flex flex-col min-h-screen">
        
        {/* Simple & Clean Top Minimal Bar (Bukan Header Ganda) */}
        <header className="hidden lg:flex h-14 items-center justify-between px-8 bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
          <div>
            <h1 className="text-sm font-semibold text-[#0F172A]">{getPageTitle(pathname)}</h1>
          </div>
          <div id="admin-navbar-actions" className="flex h-full items-center" />
        </header>

        {/* Page Main View */}
        <div className="min-w-0 w-full flex-1">
          {children}
        </div>

      </div>
    </div>
  );
}

