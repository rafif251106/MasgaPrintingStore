'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Star, ShieldCheck, Sparkles, CheckCircle2, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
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
  // Consolidate images list: main image + gallery images without duplicate entries
  const allImages = React.useMemo(() => {
    const list: string[] = [];
    if (mainImage) list.push(mainImage);
    if (Array.isArray(galleryImages)) {
      galleryImages.forEach((img) => {
        if (img && !list.includes(img)) list.push(img);
      });
    }
    return list.length > 0 ? list : ['/images/products/astronaut.webp'];
  }, [mainImage, galleryImages]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragCurrentX, setDragCurrentX] = useState(0);

  const thumbnailContainerRef = useRef<HTMLDivElement>(null);

  // Keep index within bounds if images change
  useEffect(() => {
    if (currentIndex >= allImages.length) {
      setCurrentIndex(0);
    }
  }, [allImages, currentIndex]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length);
  }, [allImages.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  }, [allImages.length]);

  // Touch Swipe Handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setDragStartX(e.touches[0].clientX);
    setDragCurrentX(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    setDragCurrentX(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const deltaX = dragCurrentX - dragStartX;
    if (deltaX > 45) {
      goToPrev();
    } else if (deltaX < -45) {
      goToNext();
    }
  };

  // Mouse Drag Handlers (E-commerce Desktop Swipe)
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setDragStartX(e.clientX);
    setDragCurrentX(e.clientX);
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setDragCurrentX(e.clientX);
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const deltaX = dragCurrentX - dragStartX;
    if (deltaX > 45) {
      goToPrev();
    } else if (deltaX < -45) {
      goToNext();
    }
  };

  // Auto-scroll active thumbnail into view
  useEffect(() => {
    if (thumbnailContainerRef.current) {
      const activeEl = thumbnailContainerRef.current.children[currentIndex] as HTMLElement | undefined;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [currentIndex]);

  const currentImage = allImages[currentIndex] || allImages[0];

  return (
    <div className={`space-y-4 select-none ${className}`}>
      {/* 1. Main Interactive Image Carousel Stage */}
      <div
        className="relative w-full aspect-square bg-gradient-to-tr from-[#EAF4FF] via-[#F0F7FF] to-[#DBECFF] rounded-3xl border border-[#C5E8FF] shadow-sm flex items-center justify-center p-6 overflow-hidden group cursor-grab active:cursor-grabbing"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Decorative Grid Accent */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1677FF_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#1677FF] text-xs font-bold border border-[#C5E8FF] shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#1677FF]" />
            {category}
          </span>
        </div>

        {/* Top Right Rating & Image Counter Badge */}
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2 pointer-events-none">
          {allImages.length > 1 && (
            <span className="px-2.5 py-1 rounded-full bg-[#0F172A]/80 backdrop-blur-xs text-white text-[11px] font-bold shadow-xs">
              {currentIndex + 1} / {allImages.length}
            </span>
          )}

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-xs font-semibold text-[#0F172A] border border-[#E2E8F0] shadow-xs">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{rating}</span>
            <span className="text-[#64748B]">({soldCount}+)</span>
          </div>
        </div>

        {/* Previous & Next Navigation Buttons */}
        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToPrev();
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#0F172A] hover:text-[#1677FF] shadow-lg border border-[#E2E8F0] flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-105 cursor-pointer"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goToNext();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#0F172A] hover:text-[#1677FF] shadow-lg border border-[#E2E8F0] flex items-center justify-center transition-all opacity-85 hover:opacity-100 hover:scale-105 cursor-pointer"
              aria-label="Foto selanjutnya"
            >
              <ChevronRight className="w-5 h-5 stroke-[2.5]" />
            </button>
          </>
        )}

        {/* Center Image Slide */}
        <div className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center transition-transform duration-300 pointer-events-none">
          {currentImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={currentImage}
              src={currentImage}
              alt={`${name} - foto ${currentIndex + 1}`}
              className="w-full h-full object-contain drop-shadow-[0_12px_24px_rgba(22,119,255,0.2)] animate-fadeIn"
              draggable={false}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#94A3B8]">
              <Layers className="w-16 h-16 stroke-[1.5]" />
              <span className="text-xs mt-2 font-medium">Foto Produk Stiker</span>
            </div>
          )}
        </div>

        {/* Bottom Banner */}
        <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between text-[11px] text-[#1677FF] bg-white/90 backdrop-blur-xs px-3.5 py-1.5 rounded-xl border border-[#C5E8FF] shadow-xs pointer-events-none">
          <span className="font-semibold">Bahan Vinyl Premium Waterproof</span>
          <span className="font-medium text-[#64748B]">Geser untuk melihat foto</span>
        </div>
      </div>

      {/* 2. Interactive Thumbnails Row (Supports up to 20 images with smooth scroll) */}
      {allImages.length > 1 && (
        <div
          ref={thumbnailContainerRef}
          className="flex gap-2 overflow-x-auto pb-2 pt-1 scroll-smooth no-scrollbar"
        >
          {allImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              className={`relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border-2 flex items-center justify-center p-1.5 transition-all shrink-0 bg-white cursor-pointer ${
                currentIndex === idx
                  ? 'border-[#1677FF] shadow-md ring-2 ring-[#9ED9FF] scale-102'
                  : 'border-[#E2E8F0] hover:border-[#9ED9FF] opacity-70 hover:opacity-100'
              }`}
              aria-label={`Lihat foto ${idx + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`Thumbnail ${idx + 1}`}
                className="w-full h-full object-contain rounded-lg"
                draggable={false}
              />
              {idx === 0 && (
                <span className="absolute -top-1.5 -left-1 px-1.5 py-0.2 rounded-md bg-[#1677FF] text-white text-[8px] font-bold shadow-xs">
                  Katalog
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* 3. Value Proposition Badges */}
      <div className="grid grid-cols-3 gap-2.5 pt-1">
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
