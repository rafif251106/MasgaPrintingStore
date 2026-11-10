'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Sparkles, ShieldCheck, Zap } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function CartEmptyState() {
  return (
    <div className="max-w-2xl mx-auto py-12 sm:py-16 text-center animate-fadeIn">
      {/* Icon Graphic */}
      <div className="relative inline-flex items-center justify-center mb-6">
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-[#EAF4FF] via-[#F0F7FF] to-[#C5E8FF] border border-[#9ED9FF] flex items-center justify-center shadow-lg shadow-[#1677FF]/10">
          <ShoppingBag className="w-14 h-14 sm:w-16 sm:h-16 text-[#1677FF] stroke-[1.8]" />
        </div>
        <div className="absolute -top-2 -right-2 w-9 h-9 rounded-full bg-[#1677FF] text-white flex items-center justify-center shadow-md animate-bounce">
          <Sparkles className="w-4 h-4" />
        </div>
      </div>

      {/* Headline & Description */}
      <h2 className="text-xl sm:text-2xl font-black text-[#0F172A] tracking-tight">
        Keranjang Belanja Anda Masih Kosong
      </h2>
      <p className="mt-2 text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
        Belum ada produk stiker yang ditambahkan. Jelajahi katalog Masga Print Store untuk menemukan stiker die cut, hologram, atau label kemasan UMKM berkualitas tinggi!
      </p>

      {/* CTA Buttons */}
      <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link href="/#katalog" className="w-full sm:w-auto">
          <Button
            size="lg"
            fullWidth
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="rounded-full shadow-lg shadow-[#1677FF]/25 font-bold text-xs sm:text-sm px-7"
          >
            Mulai Belanja Stiker
          </Button>
        </Link>
        <Link href="/profil" className="w-full sm:w-auto">
          <Button
            variant="outline"
            size="lg"
            fullWidth
            className="rounded-full text-xs sm:text-sm px-6 font-semibold"
          >
            Lihat Profil & Alamat
          </Button>
        </Link>
      </div>

      {/* Features Bar */}
      <div className="mt-12 pt-8 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0]/80 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#0F172A]">Proses Cepat</h4>
            <p className="text-[11px] text-[#64748B]">Cetak 1-2 hari kerja siap kirim</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0]/80 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#0F172A]">Kualitas Tajam</h4>
            <p className="text-[11px] text-[#64748B]">Resolusi tinggi, anti luntur</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0]/80 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-[#0F172A]">Aman & Bergaransi</h4>
            <p className="text-[11px] text-[#64748B]">Packing ekstra tebal & rapi</p>
          </div>
        </div>
      </div>
    </div>
  );
}

