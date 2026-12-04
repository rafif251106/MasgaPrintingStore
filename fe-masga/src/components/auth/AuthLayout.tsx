'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';

interface AuthLayoutProps {
  children: ReactNode;
  isAdmin?: boolean;
}

export default function AuthLayout({ children, isAdmin = false }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#EAF4FF] via-[#F0F7FF] to-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      
      {/* Decorative Background Curved Shapes */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#C5E8FF]/40 to-transparent" />
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#9ED9FF]/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-[#C5E8FF]/40 blur-3xl" />

      {/* Main Container */}
      <div className={`relative z-10 w-full flex items-center justify-center gap-10 ${isAdmin ? 'max-w-md' : 'max-w-4xl'}`}>
        
        {/* Left Decorative Sticker Sheet (Desktop Only, for Buyer Auth) */}
        {!isAdmin && (
          <div className="hidden lg:flex flex-col items-center justify-center relative select-none">
            {/* Sticker Pack Sheet mockup matching Image 1 */}
            <div className="w-48 h-64 bg-white/85 backdrop-blur-md rounded-3xl p-4 shadow-[0_12px_36px_rgba(22,119,255,0.1)] border-2 border-dashed border-[#9ED9FF] rotate-[-7deg] hover:rotate-0 transition-transform duration-300 relative">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-black tracking-wider text-[#1677FF] uppercase">
                  Masga Pack
                </span>
                <span className="text-amber-400 text-xs">★</span>
              </div>

              {/* Smiley Sticker */}
              <div className="w-14 h-14 rounded-full bg-[#FFE600] border-2 border-[#0F172A] flex items-center justify-center text-xl shadow-xs mx-auto mb-2">
                😊
              </div>

              {/* "OK!" Sticker */}
              <div className="bg-[#22A6FF] text-white font-black text-xs px-3 py-1.5 rounded-full text-center tracking-wider shadow-sm rotate-6 my-2 border border-white">
                OK!
              </div>

              {/* Heart & Lightning */}
              <div className="flex justify-around items-center mt-3">
                <div className="w-8 h-8 rounded-full bg-[#FF4D4D] text-white flex items-center justify-center text-sm shadow-xs border border-white">
                  ❤
                </div>
                <div className="w-8 h-8 rounded-full bg-[#FFAA00] text-white flex items-center justify-center text-sm shadow-xs border border-white">
                  ⚡
                </div>
              </div>
            </div>

            <p className="text-[11px] font-semibold text-[#1677FF] mt-4 tracking-wide">
              Stiker Custom Berkualitas
            </p>
          </div>
        )}

        {/* Center / Right Auth Card */}
        <div className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-[#E2E8F0] bg-white shadow-[0_16px_48px_rgba(22,119,255,0.1)] sm:rounded-[32px]">
          {children}
        </div>

      </div>

      {/* Return to Catalog Footer Link */}
      <div className="relative z-10 mt-6 text-center">
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-medium text-[#64748B] shadow-sm transition-colors hover:border-[#9ED9FF] hover:bg-[#EAF4FF] hover:text-[#1677FF]"
        >
          Kembali ke Beranda Masga Printing Store
        </Link>
      </div>

    </div>
  );
}
