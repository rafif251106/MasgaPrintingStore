'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { ShoppingCart, Star, Check, Loader2 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCartClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAdding) return;

    setIsAdding(true);
    try {
      const success = await addToCart(product, 1, {
        variantId: product.defaultVariantId,
        designType: 'template',
        designTemplateId: product.defaultTemplateId,
      });

      if (success) {
        setIsSuccess(true);
        setTimeout(() => setIsSuccess(false), 1800);
      }
    } finally {
      setIsAdding(false);
    }
  };

  /**
   * Rendering visual stiker fisik die-cut berkualitas tinggi
   * Menampilkan white die-cut contour, ambient drop shadow, dan detail material stiker asli UMKM
   */
  const renderProductGraphic = (name: string) => {
    if (name.includes('Astronaut')) {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#F0F7FF] to-[#E2EFFF] flex items-center justify-center p-4 relative overflow-hidden select-none">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#1677FF_1px,transparent_1px)] [background-size:12px_12px]" />

          {/* Die Cut Astronaut Sticker */}
          <div className="relative z-10 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-1">
            <svg
              viewBox="0 0 160 160"
              className="w-32 h-32 drop-shadow-[0_10px_16px_rgba(22,119,255,0.18)]"
            >
              {/* White Die-Cut Contour Outer Layer */}
              <filter id="stickerShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.12" />
              </filter>

              <g filter="url(#stickerShadow)">
                {/* Thick Die Cut White Border */}
                <path
                  d="M48 38 C48 18 112 18 112 38 C124 40 128 54 128 66 C128 78 122 88 114 90 C116 102 118 126 112 136 C106 146 88 146 80 146 C72 146 54 146 48 136 C42 126 44 102 46 90 C38 88 32 78 32 66 C32 54 36 40 48 38 Z"
                  fill="#FFFFFF"
                  stroke="#E2E8F0"
                  strokeWidth="2.5"
                />

                {/* Astronaut Helmet */}
                <ellipse cx="80" cy="54" rx="30" ry="26" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3" />
                {/* Visor with glossy cyan reflection */}
                <ellipse cx="80" cy="54" rx="22" ry="18" fill="#0F172A" />
                <ellipse cx="80" cy="54" rx="20" ry="16" fill="#1E293B" />
                <path
                  d="M66 48 Q80 42 94 48"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle cx="90" cy="50" r="2.5" fill="#FFFFFF" />

                {/* Astronaut Body & Suit */}
                <rect x="56" y="82" width="48" height="46" rx="14" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
                {/* Chest Control Box */}
                <rect x="68" y="90" width="24" height="18" rx="4" fill="#EAF4FF" stroke="#0F172A" strokeWidth="2" />
                <circle cx="74" cy="99" r="3" fill="#1677FF" />
                <circle cx="82" cy="99" r="3" fill="#EF4444" />
                <circle cx="88" cy="99" r="2" fill="#10B981" />

                {/* Belt & Legs */}
                <line x1="56" y1="112" x2="104" y2="112" stroke="#0F172A" strokeWidth="2.5" />
                <line x1="80" y1="112" x2="80" y2="128" stroke="#0F172A" strokeWidth="3" />
              </g>

              {/* Mini Companion Rocket Sticker */}
              <g transform="translate(108, 32) rotate(18)">
                <path
                  d="M12 0 C18 12 18 28 12 34 C6 28 6 12 12 0 Z"
                  fill="#EF4444"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
                <circle cx="12" cy="16" r="3.5" fill="#FFFFFF" />
                <polygon points="4,26 12,24 20,26 12,38" fill="#F59E0B" />
              </g>

              {/* Sparkle star */}
              <polygon points="36,24 38,30 44,32 38,34 36,40 34,34 28,32 34,30" fill="#FBBF24" />
            </svg>
          </div>

          <span className="absolute bottom-2.5 left-3 text-[10px] font-semibold text-[#1677FF] bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-[#C5E8FF] shadow-2xs">
            Die Cut Presisi
          </span>
        </div>
      );
    }

    if (name.includes('Logo Custom')) {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#EAF4FF] to-[#DBECFF] flex items-center justify-center p-4 relative overflow-hidden select-none">
          {/* Subtle concentric circles */}
          <div className="absolute w-44 h-44 rounded-full border border-[#1677FF]/10 pointer-events-none" />
          <div className="absolute w-56 h-56 rounded-full border border-[#1677FF]/5 pointer-events-none" />

          {/* Die Cut Round Sticker Stack */}
          <div className="relative z-10 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-[-2deg]">
            {/* Background stacked shadow sticker */}
            <div className="absolute -inset-1 rounded-full bg-white/60 blur-[1px] translate-y-1" />

            <div className="w-28 h-28 rounded-full bg-white shadow-[0_10px_24px_rgba(22,119,255,0.18)] border-4 border-white flex flex-col items-center justify-center p-3 text-center relative ring-1 ring-[#E2E8F0]">
              {/* Glossy Reflection overlay */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/40 to-transparent pointer-events-none" />

              {/* Brand Logo Symbol */}
              <div className="w-11 h-11 mb-1">
                <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
                  <defs>
                    <linearGradient id="logoGradCard" x1="8" y1="16" x2="40" y2="36" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#22A6FF" />
                      <stop offset="1" stopColor="#1677FF" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M8 36 C8 36 8 16 16 16 C22 16 23 28 24 30 C25 28 26 16 32 16 C40 16 40 36 40 36"
                    stroke="url(#logoGradCard)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <span className="text-[11px] font-black text-[#0F172A] leading-none tracking-tight">
                masga
              </span>
              <span className="text-[8px] font-bold text-[#1677FF] uppercase tracking-wider mt-0.5">
                print store
              </span>
            </div>
          </div>

          <span className="absolute bottom-2.5 left-3 text-[10px] font-semibold text-[#1677FF] bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-[#C5E8FF] shadow-2xs">
            Kustom Desain Sendiri
          </span>
        </div>
      );
    }

    if (name.includes('Vinyl Premium')) {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#FFF7ED] to-[#FFE8D1] flex items-center justify-center p-4 relative overflow-hidden select-none">
          {/* Pop art sticker bundle visual */}
          <div className="relative z-10 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-2">
            <div className="relative">
              {/* Sticker 1: "GOOD VIBES" with bold yellow-orange vinyl & thick white outline */}
              <div className="w-32 h-24 rounded-2xl bg-gradient-to-tr from-[#FFAA00] to-[#FFC44D] p-2.5 shadow-[0_12px_22px_rgba(245,158,11,0.22)] border-4 border-white flex flex-col items-center justify-center text-center rotate-[-3deg]">
                <span className="font-black text-white text-sm sm:text-base tracking-wider uppercase leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.18)]">
                  GOOD<br />VIBES
                </span>
                <span className="text-[8px] font-extrabold text-[#78350F] bg-white/90 px-2 py-0.5 rounded-full mt-1.5 uppercase tracking-wider">
                  Premium Vinyl
                </span>
              </div>

              {/* Water Resistant badge badge overlay */}
              <div className="absolute -bottom-2 -right-3 px-2.5 py-1 bg-[#1677FF] text-white rounded-full text-[9px] font-bold shadow-md border-2 border-white flex items-center gap-1">
                <span>💧</span>
                <span>Anti Air</span>
              </div>
            </div>
          </div>

          <span className="absolute bottom-2.5 left-3 text-[10px] font-semibold text-amber-700 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-amber-200 shadow-2xs">
            Laminasi Glossy / Doff
          </span>
        </div>
      );
    }

    if (name.includes('Kraft')) {
      return (
        <div className="w-full h-full bg-gradient-to-b from-[#FBF5ED] to-[#F1E5D3] flex items-center justify-center p-4 relative overflow-hidden select-none">
          {/* Vintage Brown Box & Kraft Label simulation */}
          <div className="relative z-10 transition-transform duration-300 group-hover:scale-105">
            {/* Box package silhouette */}
            <div className="w-32 h-26 rounded-xl bg-[#D6A77A] border-2 border-[#BC8857] shadow-[0_10px_20px_rgba(146,64,14,0.14)] p-2.5 flex flex-col items-center justify-center relative">
              {/* Inner Label Sticker with rustic serrated edge look */}
              <div className="w-24 h-16 rounded-lg bg-[#FAF6F0] border border-[#C29367] shadow-xs flex flex-col items-center justify-center p-1 text-center">
                <span className="text-xs font-serif font-black text-[#5C3B1E] tracking-tight">
                  Thank You!
                </span>
                <div className="flex items-center gap-1 text-[8px] text-[#8C5D34] mt-0.5 font-medium">
                  <span className="text-red-500">❤</span>
                  <span>Handmade with Love</span>
                </div>
              </div>
            </div>
          </div>

          <span className="absolute bottom-2.5 left-3 text-[10px] font-semibold text-[#8C5D34] bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-[#D6A77A] shadow-2xs">
            Bahan Kraft Ramah Lingkungan
          </span>
        </div>
      );
    }

    // Default Hologram / Transparan
    return (
      <div className="w-full h-full bg-gradient-to-tr from-[#EAF4FF] via-[#F8FAFC] to-[#E0F2FE] flex items-center justify-center p-4 relative overflow-hidden select-none">
        <div className="w-28 h-28 rounded-2xl bg-white shadow-md border-2 border-white flex flex-col items-center justify-center text-center p-3">
          <div className="w-8 h-8 rounded-full bg-[#1677FF]/10 text-[#1677FF] flex items-center justify-center mb-1 text-sm font-bold">
            ✦
          </div>
          <span className="text-xs font-bold text-[#0F172A]">{product.name}</span>
          <span className="text-[9px] text-[#1677FF] mt-0.5 font-medium">{product.category}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="group bg-white rounded-3xl border border-[#E2E8F0] hover:border-[#9ED9FF] overflow-hidden shadow-xs hover:shadow-[0_16px_36px_rgba(22,119,255,0.12)] transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      
      {/* Clickable Image & Content Area */}
      <Link href={`/produk/${product.id}`} className="block p-2.5 sm:p-4">
        {/* Product Visual Box */}
        <div className="w-full h-32 sm:h-48 rounded-xl sm:rounded-2xl overflow-hidden mb-2.5 sm:mb-3.5 border border-[#F1F5F9] relative bg-white">
          {product.imageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            renderProductGraphic(product.name)
          )}
        </div>

        {/* Category Chip Tag */}
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[9px] sm:text-[10px] font-semibold text-[#1677FF] bg-[#EAF4FF] px-1.5 sm:px-2 py-0.5 rounded-full truncate">
            {product.category}
          </span>
          <div className="flex items-center text-amber-500 text-[11px] gap-0.5 font-bold ml-auto">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{product.rating || 4.9}</span>
          </div>
        </div>

        {/* Product Title */}
        <h3 className="font-bold text-xs sm:text-sm text-[#0F172A] group-hover:text-[#1677FF] transition-colors line-clamp-1 leading-snug">
          {product.name}
        </h3>

        {/* Short description */}
        <p className="text-[10px] sm:text-[11px] text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
          {product.description}
        </p>
      </Link>

      {/* Price & Action Button Area */}
      <div className="px-2.5 sm:px-4 pb-3 sm:pb-4 pt-2 border-t border-[#F8FAFC] flex items-center justify-between gap-1 mt-auto">
        <div>
          <span className="text-[9px] sm:text-[10px] text-[#94A3B8] block leading-none">Mulai dari</span>
          <span className="text-xs sm:text-lg font-black text-[#1677FF] tracking-tight">
            {product.priceFormatted}
          </span>
        </div>

        {/* Cart Icon Button with dynamic status feedback */}
        <button
          type="button"
          onClick={handleCartClick}
          disabled={isAdding}
          className={`h-9 sm:h-10 px-2.5 sm:px-3.5 rounded-full border transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 ${
            isSuccess
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'border-[#1183BA]/30 bg-[#E7F8FF] text-[#1183BA] hover:bg-[#1183BA] hover:text-white'
          } ${isAdding ? 'opacity-80 cursor-wait' : ''}`}
          title={isSuccess ? 'Berhasil Ditambahkan ke Keranjang' : 'Tambah ke Keranjang'}
          aria-label={`Tambah ${product.name} ke keranjang`}
        >
          {isAdding ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#1183BA]" />
          ) : isSuccess ? (
            <>
              <Check className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Masuk</span>
            </>
          ) : (
            <ShoppingCart className="w-4 h-4" />
          )}
        </button>
      </div>

    </div>
  );
}
