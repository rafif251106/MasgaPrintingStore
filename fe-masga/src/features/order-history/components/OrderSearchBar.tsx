'use client';

import React, { useState } from 'react';
import { Search, X } from 'lucide-react';

interface OrderSearchBarProps {
  value: string;
  onSearch: (query: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const OrderSearchBar: React.FC<OrderSearchBarProps> = ({
  value,
  onSearch,
  placeholder = 'Cari berdasarkan nomor pesanan (cth: ORD-20261117-...)',
  disabled = false,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    setInputValue(value);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(inputValue.trim());
  };

  const handleClear = () => {
    setInputValue('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative flex items-center">
        <Search className="absolute left-4 w-4 h-4 text-[#94A3B8] pointer-events-none" />
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full pl-11 pr-20 sm:pr-24 py-2.5 sm:py-3 text-xs sm:text-sm bg-white rounded-2xl border border-[#E2E8F0] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/20 focus:outline-hidden transition-all shadow-2xs disabled:bg-slate-50 disabled:cursor-not-allowed"
        />
        <div className="absolute right-2 flex items-center gap-1">
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={disabled}
            className="px-3 py-1.5 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white text-xs font-bold transition-all shadow-2xs disabled:opacity-50"
          >
            Cari
          </button>
        </div>
      </div>
    </form>
  );
};
