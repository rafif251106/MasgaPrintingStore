'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ProductCategory, SortOption, CategoryOption } from '@/types/product';
import { ChevronDown, Filter, Check, RotateCcw } from 'lucide-react';

interface CategoryChipsProps {
  categories?: CategoryOption[];
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  activeSort: SortOption;
  onSelectSort: (sort: SortOption) => void;
  totalCount?: number;
}

export default function CategoryChips({
  categories = [],
  activeCategory,
  onSelectCategory,
  activeSort,
  onSelectSort,
  totalCount,
}: CategoryChipsProps) {
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const filterRef = useRef<HTMLDivElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

  const sortLabels: Record<SortOption, string> = {
    'terpopuler': 'Terpopuler',
    'terbaru': 'Terbaru',
    'harga-terendah': 'Harga Terendah',
    'harga-tertinggi': 'Harga Tertinggi',
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setFilterDropdownOpen(false);
      }
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const isFiltered = activeCategory !== 'Semua';

  return (
    <div className="w-full flex flex-col gap-3 py-3">
      
      <div className="flex sm:hidden items-center gap-2 -mb-1">
        <span className="w-1.5 h-5 bg-[#1677FF] rounded-full inline-block" />
        <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">Katalog Produk</h2>
      </div>

      {/* Top Bar: Title, Filter by Category Button, and Sort Dropdown */}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        
        {/* Left: Section Header & Filter Button */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Section Indicator */}
          <div className="hidden sm:flex items-center gap-2 pr-1">
            <span className="w-1.5 h-5 bg-[#1677FF] rounded-full inline-block" />
            <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">
              Katalog Produk
            </h2>
          </div>

          {/* Tombol Filter by Kategori */}
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => {
                setFilterDropdownOpen(!filterDropdownOpen);
                setSortDropdownOpen(false);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-sm font-bold transition-all cursor-pointer border whitespace-nowrap ${
                isFiltered
                  ? 'bg-[#1677FF] text-white border-[#1677FF] shadow-[0_4px_12px_rgba(22,119,255,0.25)]'
                  : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:border-[#1677FF] hover:text-[#1677FF] shadow-2xs'
              }`}
              title="Filter katalog berdasarkan kategori"
            >
              <Filter className="w-3.5 h-3.5 shrink-0" />
              <span>Kategori</span>
              {isFiltered && (
                <span className="px-1.5 py-0.2 bg-white/20 text-white text-[10px] rounded-full font-black">
                  1
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  filterDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Dropdown Menu Filter Kategori */}
            {filterDropdownOpen && (
              <div className="absolute left-0 mt-2 w-64 sm:w-72 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] p-3 z-30 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#F1F5F9]">
                  <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-[#1677FF]" />
                    Filter by Kategori
                  </span>
                  {isFiltered && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory('Semua');
                        setFilterDropdownOpen(false);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1677FF] hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                  {/* Opsi Semua */}
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('Semua');
                      setFilterDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                      activeCategory === 'Semua'
                        ? 'bg-[#EAF4FF] text-[#1677FF] font-bold'
                        : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {activeCategory === 'Semua' && <Check className="w-3.5 h-3.5 text-[#1677FF]" />}
                      Semua Kategori
                    </span>
                    {totalCount !== undefined && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] font-bold">
                        {totalCount}
                      </span>
                    )}
                  </button>

                  {/* Kategori yang Terdaftar */}
                  {categories.map((cat) => {
                    const isSelected =
                      activeCategory.toLowerCase() === cat.name.toLowerCase();
                    return (
                      <button
                        key={cat.id ?? cat.name}
                        type="button"
                        onClick={() => {
                          onSelectCategory(cat.name);
                          setFilterDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                          isSelected
                            ? 'bg-[#EAF4FF] text-[#1677FF] font-bold'
                            : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate pr-2">
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />}
                          <span className="truncate">{cat.name}</span>
                        </span>
                        {cat.count !== undefined && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] font-bold shrink-0">
                            {cat.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Sort Dropdown ("Urutkan: Terpopuler ⌵") */}
        <div className="relative shrink-0" ref={sortRef}>
          <button
            type="button"
            onClick={() => {
              setSortDropdownOpen(!sortDropdownOpen);
              setFilterDropdownOpen(false);
            }}
            className="px-2.5 sm:px-4 py-2 rounded-full text-[11px] sm:text-sm font-semibold bg-white text-[#0F172A] border border-[#E2E8F0] hover:border-[#CBD5E1] flex items-center gap-1 sm:gap-1.5 transition-all shadow-2xs cursor-pointer whitespace-nowrap"
          >
            <span className="hidden sm:inline text-[#64748B] font-normal">Urutkan:</span>
            <span className="font-semibold text-[#0F172A]">{sortLabels[activeSort]}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-200 ${
                sortDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {sortDropdownOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-2 z-30 animate-in fade-in zoom-in-95 duration-150">
              {(['terpopuler', 'terbaru', 'harga-terendah', 'harga-tertinggi'] as SortOption[]).map(
                (sortKey) => (
                  <button
                    key={sortKey}
                    type="button"
                    onClick={() => {
                      onSelectSort(sortKey);
                      setSortDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#EAF4FF] transition-colors cursor-pointer ${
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


      {/* Bottom Bar: Horizontal Scrollable Chips of Registered Categories */}
      <div className="w-full flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
        {/* Chip "Semua" */}
        <button
          type="button"
          onClick={() => onSelectCategory('Semua')}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
            activeCategory === 'Semua'
              ? 'bg-[#1677FF] text-white shadow-[0_4px_12px_rgba(22,119,255,0.28)]'
              : 'bg-white text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
          }`}
        >
          Semua {totalCount !== undefined ? `(${totalCount})` : ''}
        </button>

        {/* Dynamic Category Chips from Registered Products */}
        {categories.map((cat) => {
          const isActive = activeCategory.toLowerCase() === cat.name.toLowerCase();
          return (
            <button
              key={cat.id ?? cat.name}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-[#1677FF] text-white shadow-[0_4px_12px_rgba(22,119,255,0.28)]'
                  : 'bg-white text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
              }`}
            >
              {cat.name}
              {cat.count !== undefined ? ` (${cat.count})` : ''}
            </button>
          );
        })}
      </div>

    </div>
  );
}
