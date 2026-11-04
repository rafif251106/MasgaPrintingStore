'use client';

import React, { useState } from 'react';
import { ProductCategory, SortOption } from '@/types/product';
import { ChevronDown } from 'lucide-react';

interface CategoryChipsProps {
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  activeSort: SortOption;
  onSelectSort: (sort: SortOption) => void;
}

const MAIN_CATEGORIES: ProductCategory[] = [
  'Semua',
  'Stiker Die Cut',
  'Stiker Label',
  'Stiker Vinyl',
  'Label Kemasan',
];

const MORE_CATEGORIES: ProductCategory[] = [
  'Stiker Hologram',
  'Stiker Transparan',
  'Lainnya',
];

export default function CategoryChips({
  activeCategory,
  onSelectCategory,
  activeSort,
  onSelectSort,
}: CategoryChipsProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const sortLabels: Record<SortOption, string> = {
    'terpopuler': 'Terpopuler',
    'terbaru': 'Terbaru',
    'harga-terendah': 'Harga Terendah',
    'harga-tertinggi': 'Harga Tertinggi',
  };

  const isMoreActive = MORE_CATEGORIES.includes(activeCategory);

  return (
    <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-4">
      
      {/* Left: Category Section Title + Chips */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        
        {/* Title "| Kategori" */}
        <div className="flex items-center gap-2 pr-2">
          <span className="w-1 h-5 bg-[#1677FF] rounded-full inline-block" />
          <span className="text-base font-bold text-[#0F172A] tracking-tight">
            Kategori
          </span>
        </div>

        {/* Main Category Chips */}
        {MAIN_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1677FF] text-white shadow-[0_4px_12px_rgba(22,119,255,0.28)]'
                  : 'bg-white text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
              }`}
            >
              {cat}
            </button>
          );
        })}

        {/* Dropdown "Lainnya ⌵" */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              isMoreActive
                ? 'bg-[#1677FF] text-white shadow-xs'
                : 'bg-white text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0]'
            }`}
          >
            <span>{isMoreActive ? activeCategory : 'Lainnya'}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-2 z-30">
              {MORE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onSelectCategory(cat);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#EAF4FF] transition-colors ${
                    activeCategory === cat ? 'text-[#1677FF] font-bold' : 'text-[#0F172A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Right: Sort Dropdown ("Urutkan: Terpopuler ⌵") */}
      <div className="relative self-end sm:self-auto shrink-0">
        <button
          type="button"
          onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
          className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:border-[#CBD5E1] flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
        >
          <span className="text-[#64748B] font-normal">Urutkan:</span>
          <span className="font-semibold text-[#0F172A]">{sortLabels[activeSort]}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
        </button>

        {sortDropdownOpen && (
          <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-2 z-30">
            {(['terpopuler', 'terbaru', 'harga-terendah', 'harga-tertinggi'] as SortOption[]).map(
              (sortKey) => (
                <button
                  key={sortKey}
                  type="button"
                  onClick={() => {
                    onSelectSort(sortKey);
                    setSortDropdownOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#EAF4FF] transition-colors ${
                    activeSort === sortKey ? 'text-[#1677FF] font-bold' : 'text-[#0F172A]'
                  }`}
                >
                  {sortLabels[sortKey]}
                </button>
              )
            )}
          </div>
        )}
      </div>

    </div>
  );
}

