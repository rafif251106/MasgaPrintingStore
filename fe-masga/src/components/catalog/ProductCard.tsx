'use client';

import React from 'react';
import Link from 'next/link';
import { Product } from '@/types/product';
import { useCart } from '@/context/CartContext';
import { ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();

  const handleCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  // Helper visual thumbnail generator matching the 4 product cards in Image 1
  const renderProductGraphic = (name: string) => {
    if (name.includes('Astronaut')) {
      return (
        <div className="w-full h-full bg-[#F0F7FF] flex items-center justify-center p-4">
          <svg viewBox="0 0 120 120" className="w-24 h-24 drop-shadow-md">
            {/* Astronaut Die Cut Graphic */}
            <circle cx="60" cy="45" r="28" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
            <ellipse cx="60" cy="45" rx="18" ry="14" fill="#0F172A" />
            <path d="M50 40 Q60 36 70 40" stroke="#38B6FF" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Suit */}
            <rect x="42" y="70" width="36" height="34" rx="10" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3" />
            <rect x="52" y="76" width="16" height="12" rx="3" fill="#22A6FF" />
            {/* Rocket next to it */}
            <g transform="translate(82, 40) rotate(15)">
              <path d="M8 0 Q16 12 16 28 L0 28 Q0 12 8 0 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />
              <circle cx="8" cy="14" r="3" fill="#FFFFFF" />
            </g>
          </svg>
        </div>
      );
    }

    if (name.includes('Logo Custom')) {
      return (
        <div className="w-full h-full bg-[#EAF4FF] flex items-center justify-center p-4">
          <div className="w-28 h-28 rounded-full bg-white shadow-md border-2 border-[#1677FF]/30 flex flex-col items-center justify-center p-3 text-center">
            <div className="w-10 h-10 mb-1">
              <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
                <path
                  d="M8 36 C8 36 8 16 16 16 C22 16 23 28 24 30 C25 28 26 16 32 16 C40 16 40 36 40 36"
                  stroke="#1677FF"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-[10px] font-black text-[#0F172A] leading-none">masga</span>
            <span className="text-[8px] font-bold text-[#1677FF] uppercase mt-0.5">print store</span>
          </div>
        </div>
      );
    }

    if (name.includes('Vinyl Premium')) {
      return (
        <div className="w-full h-full bg-[#FFF7ED] flex items-center justify-center p-4">
          <div className="relative">
            <div className="w-28 h-24 rounded-2xl bg-[#FFAA00] flex items-center justify-center p-2 shadow-md rotate-[-4deg] border-2 border-white">
              <span className="font-black text-white text-xs text-center leading-tight drop-shadow-xs">
                GOOD<br />VIBES
              </span>
            </div>
            <div className="absolute -bottom-2 -right-2 px-2 py-1 bg-[#1677FF] rounded-lg text-[9px] font-bold text-white shadow-xs">
              WATERPROOF
            </div>
          </div>
        </div>
      );
    }

    if (name.includes('Kraft')) {
      return (
        <div className="w-full h-full bg-[#FDF8F0] flex items-center justify-center p-4">
          <div className="w-28 h-26 rounded-xl bg-[#D4A373] shadow-md border border-[#C28E5C] flex flex-col items-center justify-center p-3 text-center">
            <span className="text-[9px] font-serif font-bold text-[#4A321E] italic">
              Thank You!
            </span>
            <div className="w-4 h-4 text-red-600 mt-1">❤</div>
            <span className="text-[7px] text-[#4A321E]/80 tracking-widest uppercase mt-1">
              Custom Label
            </span>
          </div>
        </div>
      );
    }

    // Default Hologram / Transparan
    return (
      <div className="w-full h-full bg-gradient-to-tr from-[#9ED9FF]/30 to-[#E8FFFF] flex items-center justify-center p-4">
        <div className="w-24 h-24 rounded-2xl bg-white/90 backdrop-blur-xs shadow-md border border-[#C5E8FF] flex items-center justify-center text-center p-2">
          <span className="text-xs font-bold text-[#1677FF]">{product.name}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="group bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#9ED9FF] overflow-hidden shadow-2xs hover:shadow-[0_12px_30px_rgba(22,119,255,0.12)] transition-all duration-200 flex flex-col justify-between">
      
      {/* Clickable Image & Title Area */}
      <Link href={`/produk/${product.id}`} className="block p-3 sm:p-4">
        {/* Product Image Box */}
        <div className="w-full h-44 rounded-xl overflow-hidden mb-3 border border-[#F1F5F9] relative group-hover:scale-[1.02] transition-transform duration-200">
          {renderProductGraphic(product.name)}
        </div>

        {/* Product Title */}
        <h3 className="font-bold text-sm text-[#0F172A] group-hover:text-[#1677FF] transition-colors line-clamp-1">
          {product.name}
        </h3>

        <p className="text-[11px] text-[#64748B] mt-0.5 line-clamp-1">
          {product.category}
        </p>
      </Link>

      {/* Price & Cart Button Area */}
      <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-1 flex items-center justify-between">
        <span className="text-base font-bold text-[#1677FF] tracking-tight">
          {product.priceFormatted}
        </span>

        {/* Cart Icon Button (triggers login if guest, adds to cart if logged in) */}
        <button
          type="button"
          onClick={handleCartClick}
          className="w-9 h-9 rounded-full border border-[#1677FF] text-[#1677FF] hover:bg-[#1677FF] hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-2xs"
          title="Tambah ke Keranjang"
          aria-label={`Tambah ${product.name} ke keranjang`}
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}

