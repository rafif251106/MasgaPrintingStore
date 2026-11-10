'use client';

import React, { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
  pill?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  pill = true,
  leftIcon,
  rightIcon,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center flex-row flex-nowrap whitespace-nowrap font-medium transition-all duration-150 focus:outline-hidden focus:ring-2 focus:ring-offset-1 focus:ring-[#1677FF] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99] select-none';

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-1.5 gap-1.5',
    md: 'text-sm px-5 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white shadow-[0_4px_14px_rgba(22,119,255,0.3)] hover:shadow-[0_6px_20px_rgba(22,119,255,0.38)] border border-transparent',
    secondary:
      'bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-2xs',
    outline:
      'bg-transparent hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] shadow-2xs',
    ghost:
      'bg-transparent hover:bg-[#EAF4FF] text-[#1677FF] border border-transparent',
    danger:
      'bg-red-600 hover:bg-red-700 text-white shadow-xs border border-transparent',
  };

  const roundedStyles = pill ? 'rounded-full' : 'rounded-xl';
  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${roundedStyles} ${widthStyles} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span className="inline-flex items-center">{children}</span>
        </>
      ) : (
        <>
          {leftIcon && <span className="shrink-0 inline-flex items-center">{leftIcon}</span>}
          <span className="inline-flex items-center">{children}</span>
          {rightIcon && <span className="shrink-0 inline-flex items-center">{rightIcon}</span>}
        </>
      )}
    </button>
  );
}

