'use client';

import React from 'react';
import { VariantSelectorProps, ProductVariant, MaterialOption, DesignTemplate } from '../types';
import { useProductConfig } from '../hooks/useProductConfig';
import { formatRupiah } from '@/lib/api';
import { Check, Layers, Sparkles, UploadCloud, Palette, AlertCircle } from 'lucide-react';

export default function VariantSelector({
  variants,
  materials,
  designTypes,
  designTemplates,
  className = '',
}: VariantSelectorProps) {
  const {
    selectedVariant,
    selectedMaterial,
    designType,
    selectedTemplate,
    setSelectedVariant,
    setSelectedMaterial,
    setDesignType,
    setSelectedTemplate,
    validationErrors,
  } = useProductConfig();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 1. SELEKSI VARIAN UKURAN (SIZE) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>Pilih Ukuran Stiker</span>
            <span className="text-red-500">*</span>
          </label>
          {selectedVariant && (
            <span className="text-xs text-[#1677FF] font-medium">
              Dimensi: {selectedVariant.width_mm} &times; {selectedVariant.height_mm} mm
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {variants.map((v: ProductVariant) => {
            const isSelected = selectedVariant?.id === v.id;
            const isOutOfStock = v.stock <= 0 || !v.is_active;

            return (
              <button
                key={v.id}
                type="button"
                disabled={isOutOfStock}
                onClick={() => setSelectedVariant(v)}
                className={`relative px-3.5 py-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between select-none ${
                  isSelected
                    ? 'border-[#1677FF] bg-[#EAF4FF] ring-2 ring-[#9ED9FF] shadow-xs'
                    : isOutOfStock
                    ? 'border-[#E2E8F0] bg-slate-50 opacity-50 cursor-not-allowed'
                    : 'border-[#E2E8F0] bg-white hover:border-[#9ED9FF] hover:bg-[#F0F7FF]'
                }`}
              >
                {/* Active Check Indicator */}
                {isSelected && (
                  <div className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-[#1677FF] text-white flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}

                <div>
                  <p
                    className={`text-xs font-bold ${
                      isSelected ? 'text-[#1677FF]' : isOutOfStock ? 'text-slate-400 line-through' : 'text-[#0F172A]'
                    }`}
                  >
                    {v.size_label}
                  </p>
                  <p className="text-[11px] font-semibold text-[#0F172A] mt-0.5">
                    {formatRupiah(v.price)}
                  </p>
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px]">
                  {isOutOfStock ? (
                    <span className="text-red-500 font-semibold">Stok Habis</span>
                  ) : v.stock < 15 ? (
                    <span className="text-amber-600 font-medium">Sisa {v.stock} pcs</span>
                  ) : (
                    <span className="text-[#64748B]">Stok: {v.stock}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {validationErrors.variant && (
          <div className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationErrors.variant}</span>
          </div>
        )}
      </section>

      {/* 2. SELEKSI BAHAN / FINISHING (MATERIAL) */}
      {materials && materials.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>Pilihan Bahan / Laminasi</span>
            </label>
            {selectedMaterial && (
              <span className="text-xs text-[#64748B]">
                {selectedMaterial.extraPrice > 0
                  ? `+${formatRupiah(selectedMaterial.extraPrice)}`
                  : 'Termasuk dalam harga'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {materials.map((mat: MaterialOption) => {
              const isSelected = selectedMaterial?.id === mat.id;

              return (
                <div
                  key={mat.id}
                  onClick={() => setSelectedMaterial(mat)}
                  className={`relative p-3 rounded-2xl border transition-all cursor-pointer select-none flex items-start gap-2.5 ${
                    isSelected
                      ? 'border-[#1677FF] bg-[#EAF4FF] ring-2 ring-[#9ED9FF] shadow-xs'
                      : 'border-[#E2E8F0] bg-white hover:border-[#9ED9FF] hover:bg-[#F0F7FF]'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? 'border-[#1677FF] bg-[#1677FF] text-white'
                        : 'border-[#CBD5E1] bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={`text-xs font-bold truncate ${
                          isSelected ? 'text-[#1677FF]' : 'text-[#0F172A]'
                        }`}
                      >
                        {mat.name}
                      </p>
                      {mat.badge && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#1677FF]/10 text-[#1677FF] text-[9px] font-bold shrink-0">
                          {mat.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#64748B] line-clamp-1 mt-0.5">
                      {mat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. SELEKSI MODE DESAIN (CUSTOM vs TEMPLATE) */}
      {designTypes && designTypes.length > 1 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>Jenis Desain Cetak</span>
              <span className="text-red-500">*</span>
            </label>
          </div>

          {/* Segmented Tab Control */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setDesignType('custom')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                designType === 'custom'
                  ? 'bg-white text-[#1677FF] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Desain Kustom Sendiri</span>
            </button>

            <button
              type="button"
              onClick={() => setDesignType('template')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                designType === 'template'
                  ? 'bg-white text-[#1677FF] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Pilih Dari Template</span>
            </button>
          </div>

          {/* 4. TEMPLATE SELECTOR GRID (Jika mode Template aktif) */}
          {designType === 'template' && (
            <div className="space-y-2 pt-1 animate-fadeIn">
              <p className="text-xs text-[#64748B]">
                Pilih salah satu template siap cetak gratis dari Masga Printing:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {designTemplates.map((template: DesignTemplate) => {
                  const isSelected = selectedTemplate?.id === template.id;

                  return (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col items-center text-center select-none ${
                        isSelected
                          ? 'border-[#1677FF] bg-[#EAF4FF] ring-2 ring-[#9ED9FF] shadow-xs'
                          : 'border-[#E2E8F0] bg-white hover:border-[#9ED9FF]'
                      }`}
                    >
                      {/* Template Thumbnail Visual */}
                      <div className="w-full h-20 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 mb-2 overflow-hidden">
                        {template.image_url && template.image_url.startsWith('http') ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={template.image_url}
                            alt={template.name}
                            className="max-h-full object-contain"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#1677FF] flex items-center justify-center bg-white text-[#1677FF] font-black text-xs">
                            {template.id}
                          </div>
                        )}
                      </div>

                      <p
                        className={`text-xs font-bold line-clamp-1 ${
                          isSelected ? 'text-[#1677FF]' : 'text-[#0F172A]'
                        }`}
                      >
                        {template.name}
                      </p>

                      <span className="text-[10px] text-[#64748B] mt-0.5">
                        {isSelected ? '✓ Terpilih' : 'Klik untuk pilih'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {validationErrors.design && (
                <div className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validationErrors.design}</span>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
