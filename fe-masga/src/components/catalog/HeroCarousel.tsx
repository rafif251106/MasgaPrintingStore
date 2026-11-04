'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface Slide {
  id: number;
  badge: string;
  titleBefore: string;
  titleHighlight: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
}

const SLIDES: Slide[] = [
  {
    id: 1,
    badge: 'Stiker Custom UMKM #1',
    titleBefore: 'Stiker Custom, Bikin Brand ',
    titleHighlight: 'Makin Berkesan',
    subtitle: 'Pesan stiker custom dengan mudah, kualitas terbaik, dan harga bersahabat!',
    ctaText: 'Jelajahi Katalog →',
    ctaLink: '#katalog',
  },
  {
    id: 2,
    badge: 'Cetak Cepat 1 Hari',
    titleBefore: 'Potong Presisi ',
    titleHighlight: 'Die Cut & Kiss Cut',
    subtitle: 'Bahan vinyl berkualitas anti air dan anti pudar untuk segala kemasan produk Anda.',
    ctaText: 'Lihat Pilihan Bahan →',
    ctaLink: '#katalog',
  },
  {
    id: 3,
    badge: 'Kirim Seluruh Indonesia',
    titleBefore: 'Upload Desain Instan, ',
    titleHighlight: 'Ongkir Otomatis',
    subtitle: 'Kalkulasi ongkos kirim real-time dan pembayaran aman lewat QRIS/Virtual Account.',
    ctaText: 'Pesan Sekarang →',
    ctaLink: '#katalog',
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[currentSlide];

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="relative overflow-hidden rounded-[28px] sm:rounded-[36px] bg-gradient-to-r from-[#EAF4FF] via-[#F0F7FF] to-[#E8FFFF] border border-[#C5E8FF]/60 shadow-[0_12px_40px_rgba(22,119,255,0.06)] min-h-[360px] sm:min-h-[420px] flex items-center">
        
        {/* Subtle Checkered / Geometric Pattern on Right Side */}
        <div className="absolute right-0 top-0 bottom-0 w-full sm:w-1/2 opacity-30 pointer-events-none bg-[radial-gradient(#1677FF_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-12 lg:p-16">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] tracking-tight leading-[1.15]">
              {slide.titleBefore}
              <span className="text-[#1677FF] inline-block">{slide.titleHighlight}</span>
            </h1>

            <p className="text-sm sm:text-base text-[#64748B] max-w-lg leading-relaxed font-normal">
              {slide.subtitle}
            </p>

            <div className="pt-2">
              <a
                href={slide.ctaLink}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#1677FF] hover:bg-[#0F6AF0] active:scale-[0.99] text-white font-semibold text-sm rounded-full shadow-[0_6px_20px_rgba(22,119,255,0.35)] hover:shadow-[0_8px_25px_rgba(22,119,255,0.45)] transition-all cursor-pointer"
              >
                <span>{slide.ctaText}</span>
              </a>
            </div>

            {/* Carousel Dot Indicators */}
            <div className="flex items-center gap-2 pt-4">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2.5 transition-all rounded-full cursor-pointer ${
                    currentSlide === idx
                      ? 'w-7 bg-[#1677FF]'
                      : 'w-2.5 bg-[#C5E8FF] hover:bg-[#9ED9FF]'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Right Sticker Collage Graphic (matching image mockup) */}
          <div className="lg:col-span-5 flex justify-center items-center relative">
            <div className="relative w-full max-w-[340px] h-[260px] sm:h-[300px]">
              
              {/* Sticker 1: "GOOD VIBES" Badge */}
              <div className="absolute top-2 right-4 bg-white rounded-2xl p-3 shadow-lg border border-[#E2E8F0] rotate-6 hover:rotate-0 transition-transform duration-300">
                <div className="px-3 py-1.5 bg-[#22A6FF] rounded-xl text-white font-black text-xs tracking-wider text-center uppercase drop-shadow-xs">
                  GOOD VIBES
                </div>
              </div>

              {/* Sticker 2: "Dream Big" Script Sticker */}
              <div className="absolute top-10 right-28 bg-white rounded-2xl p-2.5 shadow-md border border-[#E2E8F0] -rotate-12 hover:rotate-0 transition-transform duration-300">
                <span className="font-extrabold text-[#0F172A] text-xs px-2 py-1 block italic">
                  Dream Big ✨
                </span>
              </div>

              {/* Sticker 3: Cute Cat Sticker (Center Left) */}
              <div className="absolute bottom-6 left-4 bg-white rounded-full p-2.5 shadow-xl border-4 border-white rotate-[-8deg] hover:rotate-0 transition-transform duration-300">
                <div className="w-24 h-24 rounded-full bg-[#FFEAD6] flex flex-col items-center justify-center relative overflow-hidden border border-[#F3C49F]">
                  {/* Cat Face Vector */}
                  <div className="w-16 h-12 relative flex items-center justify-center">
                    <div className="absolute -top-1 left-2 w-4 h-4 bg-[#C87D55] rotate-45 rounded-xs" />
                    <div className="absolute -top-1 right-2 w-4 h-4 bg-[#C87D55] rotate-45 rounded-xs" />
                    <div className="w-14 h-11 bg-[#F5B584] rounded-full relative z-10 flex flex-col items-center justify-center">
                      <div className="flex gap-4 mt-2">
                        <div className="w-1.5 h-1.5 bg-[#0F172A] rounded-full" />
                        <div className="w-1.5 h-1.5 bg-[#0F172A] rounded-full" />
                      </div>
                      <div className="w-1 h-1 bg-[#E76F51] rounded-full mt-1" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticker 4: Round "masga print store" Circular Sticker (Center Right) */}
              <div className="absolute bottom-4 right-10 bg-white rounded-full p-3 shadow-2xl border-4 border-white rotate-3 hover:scale-105 transition-all duration-300">
                <div className="w-28 h-28 rounded-full bg-[#EAF4FF] border-2 border-[#1677FF]/30 flex flex-col items-center justify-center p-2 text-center">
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
                  <span className="text-[10px] font-black text-[#0F172A] leading-tight">
                    masga
                  </span>
                  <span className="text-[8px] font-bold text-[#1677FF] uppercase tracking-wider">
                    print store
                  </span>
                </div>
              </div>

              {/* Small playful sparkle accents */}
              <div className="absolute top-1 left-24 text-amber-400 font-bold text-lg select-none">✦</div>
              <div className="absolute bottom-20 left-36 text-[#1677FF] font-bold text-sm select-none">★</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

