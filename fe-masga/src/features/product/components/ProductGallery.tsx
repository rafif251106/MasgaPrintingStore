'use client';

import React, { useState } from 'react';
import { Star, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { ProductGalleryProps } from '../types';

export default function ProductGallery({
  name,
  mainImage,
  galleryImages = [],
  category,
  rating = 4.9,
  soldCount = 320,
  className = '',
}: ProductGalleryProps) {
  const images = galleryImages.length > 0 ? galleryImages : [mainImage];
  const [selectedImage, setSelectedImage] = useState<string>(images[0]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Main Image Stage */}
      <div className="relative w-full aspect-square bg-gradient-to-tr from-[#EAF4FF] via-[#F0F7FF] to-[#DBECFF] rounded-3xl border border-[#C5E8FF] shadow-sm flex items-center justify-center p-6 overflow-hidden group">
        {/* Decorative Grid Accent */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1677FF_1.5px,transparent_1.5px)] [background-size:16px_16px]" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#1677FF] text-xs font-bold border border-[#C5E8FF] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#1677FF]" />
            {category}
          </span>
        </div>

        {/* Top Right Rating Badge */}
        <div className="absolute top-4 right-4 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-xs font-semibold text-[#0F172A] border border-[#E2E8F0] shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{rating}</span>
            <span className="text-[#64748B]">({soldCount}+ terjual)</span>
          </div>
        </div>

        {/* Center Sticker Illustration / Image */}
        <div className="relative z-10 w-48 h-48 sm:w-60 sm:h-60 flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
          {selectedImage && selectedImage.startsWith('/') && !selectedImage.includes('astronaut') && !selectedImage.includes('logo-custom') ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={selectedImage}
              alt={name}
              className="max-w-full max-h-full object-contain drop-shadow-[0_12px_24px_rgba(22,119,255,0.2)]"
            />
          ) : (
            /* High-Fidelity Die-Cut Sticker Graphic */
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white shadow-[0_14px_32px_rgba(22,119,255,0.22)] border-4 border-white flex flex-col items-center justify-center p-4 text-center relative ring-2 ring-[#9ED9FF]">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/50 to-transparent pointer-events-none" />
                <div className="w-16 h-16 mb-2">
                  <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
                    <defs>
                      <linearGradient id="galleryGradM" x1="8" y1="16" x2="40" y2="36" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#22A6FF" />
                        <stop offset="1" stopColor="#1677FF" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M8 36 C8 36 8 16 16 16 C22 16 23 28 24 30 C25 28 26 16 32 16 C40 16 40 36 40 36"
                      stroke="url(#galleryGradM)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-xs font-black text-[#0F172A] tracking-tight">MASGA</span>
                <span className="text-[9px] font-bold text-[#1677FF] uppercase tracking-wider">PRINT STORE</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Banner */}
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] text-[#1677FF] bg-white/90 backdrop-blur-xs px-3.5 py-1.5 rounded-xl border border-[#C5E8FF] shadow-xs">
          <span className="font-semibold">Bahan Vinyl Premium Waterproof</span>
          <span className="font-medium text-[#64748B]">Tahan Panas & Gores</span>
        </div>
      </div>

      {/* Thumbnails Row if multiple */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedImage(img)}
              className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center p-1 transition-all overflow-hidden bg-white cursor-pointer ${
                selectedImage === img
                  ? 'border-[#1677FF] shadow-md ring-2 ring-[#9ED9FF]'
                  : 'border-[#E2E8F0] hover:border-[#9ED9FF]'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-contain" />
            </button>
          ))}
        </div>
      )}

      {/* Value Proposition Badges (Trust signals to boost conversion) */}
      <div className="grid grid-cols-3 gap-2.5 pt-2">
        <div className="p-3 rounded-2xl bg-white border border-[#E2E8F0] text-center shadow-xs">
          <ShieldCheck className="w-5 h-5 text-[#1677FF] mx-auto mb-1" />
          <p className="text-[11px] font-bold text-[#0F172A]">Garansi Presisi</p>
          <p className="text-[9px] text-[#64748B]">Potongan rapi milimeter</p>
        </div>
        <div className="p-3 rounded-2xl bg-white border border-[#E2E8F0] text-center shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
          <p className="text-[11px] font-bold text-[#0F172A]">Anti Air 100%</p>
          <p className="text-[9px] text-[#64748B]">Outdoor & Indoor grade</p>
        </div>
        <div className="p-3 rounded-2xl bg-white border border-[#E2E8F0] text-center shadow-xs">
          <Sparkles className="w-5 h-5 text-amber-500 mx-auto mb-1" />
          <p className="text-[11px] font-bold text-[#0F172A]">Warna Tajam</p>
          <p className="text-[9px] text-[#64748B]">Cetak resolusi tinggi</p>
        </div>
      </div>
    </div>
  );
}
