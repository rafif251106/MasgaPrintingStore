'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';

interface AuthLayoutProps {
  children: ReactNode;
  isAdmin?: boolean;
}

export default function AuthLayout({ children, isAdmin = false }: AuthLayoutProps) {
  return (
    <div className={`min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 lg:p-8 relative overflow-hidden ${isAdmin ? 'bg-[#F8FAFC]' : 'bg-gradient-to-b from-[#EAF4FF] via-[#F0F7FF] to-[#F8FAFC]'}`}>
      
      {/* Decorative Background Curved Shapes */}
      {!isAdmin && (
        <>
          <div className="absolute top-0 left-0 right-0 h-72 bg-gradient-to-b from-[#C5E8FF]/40 to-transparent pointer-events-none" />
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-[#9ED9FF]/30 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-[#C5E8FF]/40 rounded-full blur-3xl pointer-events-none" />
        </>
      )}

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
        <div className={`w-full max-w-md bg-white overflow-hidden relative ${isAdmin ? 'rounded-2xl border border-[#E2E8F0] shadow-sm' : 'rounded-[28px] sm:rounded-[32px] shadow-[0_16px_48px_rgba(22,119,255,0.1)] border border-[#E2E8F0]'}`}>
          {children}
        </div>

      </div>

      {/* Return to Catalog Footer Link */}
      <div className={`relative z-10 text-center ${isAdmin ? 'mt-5' : 'mt-6'}`}>
        <Link
          href="/"
          className={`inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-[#64748B] transition-colors hover:text-[#1677FF] ${isAdmin ? 'rounded-lg' : 'rounded-full bg-white border border-[#E2E8F0] hover:border-[#9ED9FF] hover:bg-[#EAF4FF] shadow-sm'}`}
        >
          Kembali ke Beranda Masga Print Store
        </Link>
      </div>

    </div>
  );
}
