'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductGalleryProps } from '../types';

export default function ProductGallery({
  name,
  mainImage,
  galleryImages = [],
  className = '',
}: ProductGalleryProps) {
  const allImages = useMemo(() => {
    const images: string[] = [];
    if (mainImage) images.push(mainImage);
    galleryImages.forEach((image) => {
      if (image && !images.includes(image)) images.push(image);
    });
    return images.length > 0 ? images : ['/images/products/astronaut.webp'];
  }, [mainImage, galleryImages]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const thumbnailContainerRef = useRef<HTMLDivElement>(null);
  const safeIndex = Math.min(currentIndex, allImages.length - 1);

  const goToImage = useCallback((index: number) => {
    const nextIndex = (index + allImages.length) % allImages.length;
    setCurrentIndex(nextIndex);
    const carousel = carouselRef.current;
    if (carousel) {
      carousel.scrollTo({ left: nextIndex * carousel.clientWidth, behavior: 'smooth' });
    }
  }, [allImages.length]);

  const handleCarouselScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const carousel = event.currentTarget;
    if (carousel.clientWidth === 0) return;
    const nextIndex = Math.round(carousel.scrollLeft / carousel.clientWidth);
    setCurrentIndex(Math.min(nextIndex, allImages.length - 1));
  };

  useEffect(() => {
    const container = thumbnailContainerRef.current;
    const activeThumbnail = container?.children[safeIndex] as HTMLElement | undefined;
    if (!container || !activeThumbnail) return;
    container.scrollTo({
      left: activeThumbnail.offsetLeft - container.offsetLeft - (container.clientWidth - activeThumbnail.clientWidth) / 2,
      behavior: 'smooth',
    });
  }, [safeIndex]);

  return (
    <div className={`space-y-2.5 sm:space-y-4 ${className}`}>
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white sm:rounded-3xl">
        <div
          ref={carouselRef}
          role="group"
          aria-label="Galeri foto produk"
          onScroll={handleCarouselScroll}
          className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {allImages.map((image, index) => (
            <div key={`${image}-${index}`} className="flex h-full w-full shrink-0 snap-center items-center justify-center bg-white p-3 sm:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={`${name} - foto ${index + 1}`}
                className="h-full w-full object-contain"
                draggable={false}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
        </div>

        {allImages.length > 1 && (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 rounded-full bg-slate-900/75 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-sm sm:bottom-4 sm:right-4 sm:text-[11px]">
            {safeIndex + 1}/{allImages.length}
          </span>
        )}

        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goToImage(safeIndex - 1)}
              className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-800 shadow-sm transition hover:bg-white hover:text-[#1677FF] sm:left-3 sm:h-10 sm:w-10"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={() => goToImage(safeIndex + 1)}
              className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-800 shadow-sm transition hover:bg-white hover:text-[#1677FF] sm:right-3 sm:h-10 sm:w-10"
              aria-label="Foto selanjutnya"
            >
              <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </>
        )}
      </div>

      {allImages.length > 1 && (
        <div ref={thumbnailContainerRef} className="flex gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {allImages.map((image, index) => (
            <button
              key={`${image}-thumb-${index}`}
              type="button"
              onClick={() => goToImage(index)}
              className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border bg-white p-0.5 transition sm:h-16 sm:w-16 sm:rounded-xl sm:p-1 ${
                safeIndex === index ? 'border-[#1677FF] ring-2 ring-[#9ED9FF]' : 'border-slate-200 hover:border-[#9ED9FF]'
              }`}
              aria-label={`Lihat foto ${index + 1}`}
              aria-current={safeIndex === index ? 'true' : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt="" className="h-full w-full rounded-md object-contain" draggable={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
