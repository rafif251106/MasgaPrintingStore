'use client';

import React, { useState, useEffect } from 'react';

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
    badge: 'Cetak Cepat Presisi',
    titleBefore: 'Potong Sempurna ',
    titleHighlight: 'Die Cut & Kiss Cut',
    subtitle: 'Bahan vinyl waterproof premium anti pudar untuk segala kemasan produk UMKM Anda.',
    ctaText: 'Lihat Pilihan Stiker →',
    ctaLink: '#katalog',
  },
  {
    id: 3,
    badge: 'Kirim Seluruh Indonesia',
    titleBefore: 'Unggah Desain Mudah, ',
    titleHighlight: 'Ongkir Otomatis',
    subtitle: 'Kalkulasi ongkir real-time otomatis dan pembayaran instan via QRIS / Virtual Account.',
    ctaText: 'Mulai Pesan Sekarang →',
    ctaLink: '#katalog',
  },
];

export default function HeroCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[currentSlide];

  return (
    <div className="relative w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-6">
      <div className="relative overflow-hidden rounded-3xl sm:rounded-[40px] bg-gradient-to-br from-[#EAF4FF] via-[#F4F9FF] to-[#E3F2FD] border border-[#C5E8FF]/80 shadow-[0_12px_28px_rgba(22,119,255,0.07)] sm:shadow-[0_16px_40px_rgba(22,119,255,0.07)] min-h-0 sm:min-h-[440px] flex items-center">
        
        {/* Subtle Checkered Graphic on the Right Side (Matching Mockup) */}
        <div className="absolute right-0 top-0 bottom-0 w-full lg:w-1/2 pointer-events-none opacity-40 bg-[linear-gradient(to_right,#C5E8FF_1px,transparent_1px),linear-gradient(to_bottom,#C5E8FF_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_60%_60%_at_70%_50%,#000_70%,transparent_100%)]" />

        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-8 items-center p-4 sm:p-12 lg:p-16">
          
          {/* Left Text Column */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-6 text-left">
            
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#9ED9FF] text-[10px] sm:text-xs font-bold text-[#1677FF] shadow-2xs">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#1677FF] animate-pulse" />
              <span>{slide.badge}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#0F172A] tracking-tight leading-[1.12] sm:leading-[1.16]">
              {slide.titleBefore}
              <span className="text-[#1677FF] inline-block drop-shadow-xs">{slide.titleHighlight}</span>
            </h1>

            {/* Subtitle */}
            <p className="text-xs sm:text-base text-[#64748B] max-w-lg leading-relaxed font-normal">
              {slide.subtitle}
            </p>

            {/* CTA Button */}
            <div className="pt-0.5 sm:pt-2">
              <a
                href={slide.ctaLink}
                className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-8 sm:py-3.5 bg-[#1677FF] hover:bg-[#0F6AF0] active:scale-[0.98] text-white font-semibold text-xs sm:text-sm rounded-full shadow-[0_8px_24px_rgba(22,119,255,0.35)] hover:shadow-[0_10px_28px_rgba(22,119,255,0.45)] transition-all cursor-pointer"
              >
                <span>{slide.ctaText}</span>
              </a>
            </div>

            {/* Carousel Dot Indicators */}
            <div className="flex items-center gap-2 pt-1 sm:pt-4">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2.5 transition-all duration-300 rounded-full cursor-pointer ${
                    currentSlide === idx
                      ? 'w-8 bg-[#1677FF]'
                      : 'w-2.5 bg-[#C5E8FF] hover:bg-[#9ED9FF]'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Right Sticker Collage Graphic (Mascot & Sticker Pack Mockup matching Image 1) */}
          <div className="lg:col-span-5 flex justify-center items-center relative select-none">
            <div className="relative w-full max-w-[300px] sm:max-w-[360px] h-[170px] sm:h-[320px] scale-[0.78] sm:scale-100">
              
              {/* Sticker 1: "GOOD VIBES" Die-Cut Typography */}
              <div className="absolute top-2 right-6 bg-white rounded-2xl p-2.5 shadow-[0_10px_25px_rgba(34,166,255,0.22)] border-3 border-white rotate-6 hover:rotate-0 transition-all duration-300 z-20 cursor-pointer">
                <div className="px-3.5 py-1.5 bg-gradient-to-r from-[#1677FF] to-[#22A6FF] rounded-xl text-white font-black text-xs sm:text-sm tracking-wider text-center uppercase drop-shadow-xs">
                  GOOD VIBES
                </div>
              </div>

              {/* Sticker 2: "Dream Big" Script Die-Cut */}
              <div className="absolute top-8 right-32 bg-white rounded-2xl p-2.5 shadow-[0_8px_20px_rgba(15,23,42,0.12)] border-3 border-white -rotate-10 hover:rotate-0 transition-all duration-300 z-10 cursor-pointer">
                <span className="font-black text-[#0F172A] text-xs px-2 py-0.5 block italic tracking-tight">
                  Dream Big ✨
                </span>
              </div>

              {/* Sticker 3: Cute Cat Mascot Sticker with Die-Cut Outline (Center Left) */}
              <div className="absolute bottom-4 left-4 bg-white rounded-full p-2.5 shadow-[0_16px_32px_rgba(15,23,42,0.14)] border-4 border-white rotate-[-6deg] hover:rotate-0 transition-all duration-300 z-20 cursor-pointer">
                <div className="w-26 h-26 rounded-full bg-gradient-to-b from-[#FFF2E2] to-[#FFE2C2] flex flex-col items-center justify-center relative overflow-hidden border border-[#F3C49F]">
                  {/* Cat Ears */}
                  <div className="absolute top-2 flex justify-between w-18 px-1">
                    <div className="w-5 h-6 bg-[#E08A56] rounded-t-full rotate-[-20deg] border-2 border-white" />
                    <div className="w-5 h-6 bg-[#E08A56] rounded-t-full rotate-[20deg] border-2 border-white" />
                  </div>

                  {/* Cat Face Silhouette */}
                  <div className="w-20 h-16 bg-[#F8A870] rounded-full relative z-10 flex flex-col items-center justify-center mt-3 border border-white/60">
                    {/* White cheeks */}
                    <div className="absolute bottom-1 w-14 h-8 bg-white/95 rounded-full" />
                    
                    {/* Eyes */}
                    <div className="flex gap-5 relative z-20 mb-1">
                      <div className="w-2 h-2.5 bg-[#0F172A] rounded-full relative">
                        <div className="w-1 h-1 bg-white rounded-full absolute top-0.5 left-0.5" />
                      </div>
                      <div className="w-2 h-2.5 bg-[#0F172A] rounded-full relative">
                        <div className="w-1 h-1 bg-white rounded-full absolute top-0.5 left-0.5" />
                      </div>
                    </div>

                    {/* Cute Nose & Smile */}
                    <div className="w-1.5 h-1 bg-[#EA580C] rounded-full relative z-20" />
                    
                    {/* Blushing cheeks */}
                    <div className="absolute bottom-3 flex justify-between w-14 px-1 z-20">
                      <div className="w-2.5 h-1.5 bg-[#FDA4AF] rounded-full blur-[0.5px]" />
                      <div className="w-2.5 h-1.5 bg-[#FDA4AF] rounded-full blur-[0.5px]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticker 4: Round "masga print store" Circular Sticker (Center Right) */}
              <div className="absolute bottom-2 right-8 bg-white rounded-full p-3 shadow-[0_20px_40px_rgba(22,119,255,0.2)] border-4 border-white rotate-4 hover:scale-105 transition-all duration-300 z-30 cursor-pointer">
                <div className="w-30 h-30 rounded-full bg-gradient-to-b from-[#FFFFFF] to-[#EAF4FF] border-2 border-[#1677FF]/30 flex flex-col items-center justify-center p-2 text-center ring-1 ring-[#C5E8FF]">
                  <div className="w-11 h-11 mb-1">
                    <svg viewBox="0 0 48 48" fill="none" className="w-full h-full">
                      <defs>
                        <linearGradient id="heroLogoGrad" x1="8" y1="16" x2="40" y2="36" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#22A6FF" />
                          <stop offset="1" stopColor="#1677FF" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M8 36 C8 36 8 16 16 16 C22 16 23 28 24 30 C25 28 26 16 32 16 C40 16 40 36 40 36"
                        stroke="url(#heroLogoGrad)"
                        strokeWidth="9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <span className="text-xs font-black text-[#0F172A] leading-tight">
                    masga
                  </span>
                  <span className="text-[8px] font-bold text-[#1677FF] uppercase tracking-wider">
                    print store
                  </span>
                </div>
              </div>

              {/* Small playful sparkle accents */}
              <div className="absolute top-1 left-20 text-amber-400 font-bold text-xl select-none animate-pulse">✦</div>
              <div className="absolute bottom-24 left-36 text-[#1677FF] font-bold text-base select-none">★</div>
              <div className="absolute top-20 right-2 text-[#22A6FF] font-bold text-sm select-none">✦</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
