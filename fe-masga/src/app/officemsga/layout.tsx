'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { Store, ShieldCheck } from 'lucide-react';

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

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* 1. Clean Left Sidebar */}
      <AdminSidebar />

      {/* 2. Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        
        {/* Simple & Clean Top Minimal Bar (Bukan Header Ganda) */}
        <header className="hidden lg:flex items-center justify-between px-8 py-3.5 bg-white/80 backdrop-blur-md border-b border-[#E2E8F0] sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#0F172A] tracking-tight">
              Toko: UMKM Masga Printing
            </span>
            <span className="text-[#CBD5E1]">|</span>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Status: Menerima Pesanan</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#64748B]">
            <div className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#1677FF]" />
              <span>Akses Khusus Pengelola</span>
            </div>
          </div>
        </header>

        {/* Page Main View */}
        <div className="flex-1">
          {children}
        </div>

      </div>
    </div>
  );
}

