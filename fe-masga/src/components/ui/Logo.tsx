'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  mobileFull?: boolean;
  clickable?: boolean;
  className?: string;
}

export default function Logo({
  size = 'md',
  showText = true,
  mobileFull = false,
  clickable = true,
  className = '',
}: LogoProps) {
  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-9 w-9',
    lg: 'h-12 w-12',
  };

  const fullLogoSizes = {
    sm: 'h-7 w-28',
    md: 'h-9 w-36',
    lg: 'h-12 w-48',
  };

  const content = (
    <span className={`inline-flex shrink-0 items-center ${className}`}>
      {showText && mobileFull ? (
        <Image
          src="/images/masga-logo-horizontal.png"
          alt="Masga Printing Store"
          width={600}
          height={160}
          className={`${fullLogoSizes[size]} object-contain`}
        />
      ) : showText ? (
        <>
          <Image
            src="/images/masga-logo-horizontal.png"
            alt="Masga Printing Store"
            width={600}
            height={160}
            className={`${fullLogoSizes[size]} object-contain max-sm:hidden`}
          />
          <Image
            src="/images/masga-ikon.png"
            alt="Masga Printing Store"
            width={160}
            height={160}
            className={`${iconSizes[size]} object-contain sm:hidden`}
          />
        </>
      ) : (
        <Image
          src="/images/masga-ikon.png"
          alt="Masga Printing Store"
          width={160}
          height={160}
          className={`${iconSizes[size]} object-contain`}
        />
      )}
    </span>
  );

  if (clickable) {
    return (
      <Link href="/" aria-label="Masga Printing Store beranda" className="inline-flex items-center transition-opacity hover:opacity-90">
        {content}
      </Link>
    );
  }

  return content;
}
