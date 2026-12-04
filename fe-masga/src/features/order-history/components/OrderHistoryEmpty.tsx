'use client';

import React from 'react';
import Link from 'next/link';
import { PackageX, ShoppingBag, RotateCcw } from 'lucide-react';

interface OrderHistoryEmptyProps {
  isFiltered: boolean;
  onResetFilter?: () => void;
}

export const OrderHistoryEmpty: React.FC<OrderHistoryEmptyProps> = ({
  isFiltered,
  onResetFilter,
}) => {
  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs p-8 sm:p-12 text-center max-w-xl mx-auto my-6">
      <div className="w-16 h-16 rounded-3xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mx-auto mb-4 border border-[#C5E8FF]">
        <PackageX className="w-8 h-8" />
      </div>

      <h3 className="text-lg font-black text-[#0F172A]">
        {isFiltered ? 'Pesanan Tidak Ditemukan' : 'Belum Ada Riwayat Pesanan'}
      </h3>

      <p className="text-xs sm:text-sm text-[#64748B] mt-1.5 max-w-md mx-auto leading-relaxed">
        {isFiltered
          ? 'Tidak ada pesanan yang cocok dengan filter atau kata kunci pencarian yang Anda masukkan.'
          : 'Anda belum pernah membuat pesanan di Masga Printing Store. Pilih produk stiker favorit Anda dan pesan sekarang!'}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {isFiltered && onResetFilter ? (
          <button
            type="button"
            onClick={onResetFilter}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Filter & Pencarian</span>
          </button>
        ) : (
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white text-xs sm:text-sm font-bold transition-all shadow-xs"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Mulai Belanja Cetak</span>
          </Link>
        )}
      </div>
    </div>
  );
};

