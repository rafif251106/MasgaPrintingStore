'use client';

import React, { useId } from 'react';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  clickable?: boolean;
  className?: string;
}

export default function Logo({
  size = 'md',
  showText = true,
  clickable = true,
  className = '',
}: LogoProps) {
  // useId mencegah tabrakan ID gradient SVG di multi-instance render
  const rawId = useId();
  const gradId1 = `logoGrad1_${rawId.replace(/:/g, '')}`;
  const gradId2 = `logoGrad2_${rawId.replace(/:/g, '')}`;

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  };

  const subtextSizes = {
    sm: 'text-[9px]',
    md: 'text-[11px]',
    lg: 'text-xs',
  };

  const content = (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Stylized Gradient "M" Logo */}
      <div className={`relative ${iconSizes[size]} shrink-0 flex items-center justify-center`}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-xs"
        >
          <defs>
            <linearGradient id={gradId1} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22A6FF" />
              <stop offset="100%" stopColor="#1677FF" />
            </linearGradient>
            <linearGradient id={gradId2} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0F6AF0" />
              <stop offset="100%" stopColor="#4DB3FF" />
            </linearGradient>
          </defs>

          {/* Rounded "M" shapes matching mockup */}
          <path
            d="M8 36 C8 36 8 16 16 16 C22 16 23 28 24 30 C25 28 26 16 32 16 C40 16 40 36 40 36"
            stroke={`url(#${gradId1})`}
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 34 C12 34 14 20 18 20 C22 20 23.5 28 24 30"
            stroke={`url(#${gradId2})`}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className={`font-black tracking-tight text-[#0F172A] ${textSizes[size]}`}>
            masga
          </span>
          <span
            className={`font-bold tracking-wider text-[#1677FF] uppercase mt-0.5 ${subtextSizes[size]}`}
          >
            print store
          </span>
        </div>
      )}
    </div>
  );

  if (clickable) {
    return (
      <Link href="/" className="hover:opacity-95 transition-opacity inline-flex items-center">
        {content}
      </Link>
    );
  }

  return content;
}
