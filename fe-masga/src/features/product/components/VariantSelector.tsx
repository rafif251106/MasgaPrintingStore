'use client';

import React, { useMemo, useState } from 'react';
import { VariantSelectorProps, ProductVariant, DesignTemplate } from '../types';
import { useProductConfig } from '../hooks/useProductConfig';
import { Check, Layers, UploadCloud, Palette, AlertCircle } from 'lucide-react';

export default function VariantSelector({
  variants,
  designTypes,
  designTemplates,
  className = '',
}: VariantSelectorProps) {
  const optionMode = variants.some((variant) => variant.option1_name && variant.option1_value);
  const option1Name = variants.find((variant) => variant.option1_name)?.option1_name || 'Opsi produk';
  const option1Values = useMemo(() => [...new Set(variants.map((variant) => variant.option1_value).filter((value): value is string => Boolean(value)))], [variants]);
  const [pickedOption1, setPickedOption1] = useState('');
  const [pickedOption2, setPickedOption2] = useState('');
  const {
    selectedVariant,
    designType,
    selectedTemplate,
    setSelectedVariant,
    setDesignType,
    setSelectedTemplate,
    validationErrors,
  } = useProductConfig();
  const option1 = pickedOption1 || selectedVariant?.option1_value || '';
  const matchingOptions = variants.filter((variant) => variant.option1_value === option1);
  const option2Name = matchingOptions.find((variant) => variant.option2_name)?.option2_name || '';
  const option2Values = [...new Set(matchingOptions.map((variant) => variant.option2_value).filter((value): value is string => Boolean(value)))];
  const applyOption = (first: string, second: string) => {
    const matched = variants.find((variant) => variant.option1_value === first && (!variant.option2_value || variant.option2_value === second));
    setSelectedVariant(matched || null);
  };

  return (
    <div className={`space-y-4 sm:space-y-6 ${className}`}>
      {/* 1. SELEKSI VARIAN UKURAN (SIZE) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>{optionMode ? `Pilih ${option1Name}` : 'Pilih Ukuran Stiker'}</span>
            <span className="text-red-500">*</span>
          </label>
          {selectedVariant && (
            <span className="text-xs text-[#1677FF] font-medium">
              Dimensi: {selectedVariant.width_mm} &times; {selectedVariant.height_mm} mm
            </span>
          )}
        </div>

        {optionMode ? <div className="space-y-3">
          <p className="text-xs font-medium text-[#64748B]">{option1Name}</p><div className="flex flex-wrap gap-2">{option1Values.map((value) => <button key={value} type="button" onClick={() => { setPickedOption1(value); setPickedOption2(''); if (variants.some((variant) => variant.option1_value === value && variant.option2_value)) setSelectedVariant(null); else applyOption(value, ''); }} className={`rounded-lg border px-3 py-2 text-xs ${option1 === value ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1677FF]' : 'border-[#E2E8F0] bg-white text-[#334155]'}`} aria-pressed={option1 === value}>{value}</button>)}</div>
          {option2Name && option1 && <div className="space-y-1.5"><p className="text-xs font-medium text-[#64748B]">{option2Name}</p><div className="flex flex-wrap gap-2">{option2Values.map((value) => { const match = matchingOptions.find((variant) => variant.option2_value === value); const disabled = !match?.is_active || (match?.stock || 0) < 1; return <button key={value} type="button" disabled={disabled} onClick={() => { setPickedOption2(value); applyOption(option1, value); }} className={`rounded-lg border px-3 py-2 text-xs disabled:opacity-40 ${pickedOption2 === value || selectedVariant?.option2_value === value ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1677FF]' : 'border-[#E2E8F0] bg-white text-[#334155]'}`}>{value}</button>; })}</div></div>}
        </div> : <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {variants.map((v: ProductVariant) => {
            const isSelected = selectedVariant?.id === v.id;
            const isOutOfStock = v.stock <= 0 || !v.is_active;

            return (
              <button
                key={v.id}
                type="button"
                disabled={isOutOfStock}
                onClick={() => setSelectedVariant(v)}
                className={`relative flex select-none flex-col justify-between rounded-xl border px-2.5 py-2.5 text-left transition-all cursor-pointer sm:rounded-2xl sm:px-3.5 sm:py-3 ${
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
                </div>

                <div className="mt-1.5 flex items-center justify-between text-[9px] sm:mt-2 sm:text-[10px]">
                  {isOutOfStock ? (
                    selectedVariant ? <span className="font-semibold text-red-500">Stok Habis</span> : <span className="sr-only">Varian tidak tersedia</span>
                  ) : v.stock < 15 ? (
                    <span className="text-amber-600 font-medium">Sisa {v.stock} pcs</span>
                  ) : (
                    <span className="text-[#64748B]">Stok: {v.stock}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>}

        {validationErrors.variant && (
          <div className="flex items-center gap-1.5 text-xs text-red-500 font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationErrors.variant}</span>
          </div>
        )}
      </section>

      {/* 2. SELEKSI MODE DESAIN (CUSTOM vs TEMPLATE) */}
      {designTypes && (designTypes.length > 1 || designTypes.includes('template')) && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-[#1677FF]" />
              <span>Jenis Desain Cetak</span>
              <span className="text-red-500">*</span>
            </label>
          </div>

          {/* Segmented Tab Control */}
          {designTypes.length > 1 && (
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setDesignType('custom')}
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[10px] font-bold transition-all cursor-pointer sm:gap-1.5 sm:rounded-xl sm:px-3 sm:text-xs ${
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
              className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-2 text-[10px] font-bold transition-all cursor-pointer sm:gap-1.5 sm:rounded-xl sm:px-3 sm:text-xs ${
                designType === 'template'
                  ? 'bg-white text-[#1677FF] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Pilih Dari Template</span>
            </button>
          </div>
          )}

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
