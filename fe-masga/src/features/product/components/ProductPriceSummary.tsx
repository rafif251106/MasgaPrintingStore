'use client';

import React from 'react';
import { ShoppingCart, Plus, Minus, CheckCircle, AlertTriangle, FileEdit } from 'lucide-react';
import Button from '@/components/ui/Button';
import { ProductPriceSummaryProps } from '../types';
import { useProductConfig } from '../hooks/useProductConfig';

export default function ProductPriceSummary({ className = '' }: ProductPriceSummaryProps) {
  const {
    selectedVariant,
    quantity,
    notes,
    unitPriceFormatted,
    totalPriceFormatted,
    isInStock,
    stockRemaining,
    validationErrors,
    isAddingToCart,
    successNotification,
    incrementQuantity,
    decrementQuantity,
    setQuantity,
    setNotes,
    handleAddToCart,
  } = useProductConfig();

  return (
    <div className={`space-y-5 ${className}`}>
      {/* 1. REAL-TIME PRICE & STOCK SUMMARY BAR */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#EAF4FF] to-[#F0F7FF] border border-[#C5E8FF] flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold text-[#64748B] block">
            Harga Satuan Varian
          </span>
          <span className="text-xl sm:text-2xl font-black text-[#1677FF] tracking-tight">
            {unitPriceFormatted}
          </span>
        </div>

        <div className="text-right">
          <span className="text-[11px] font-semibold text-[#64748B] block">Status Stok</span>
          {isInStock ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle className="w-3.5 h-3.5" />
              Tersedia ({stockRemaining} pcs)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-200">
              <AlertTriangle className="w-3.5 h-3.5" />
              Stok Habis
            </span>
          )}
        </div>
      </div>

      {/* 2. QUANTITY STEPPER SELECTOR */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider block">
          Jumlah Pesanan (Pcs)
        </label>

        <div className="flex items-center gap-4">
          <div className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={decrementQuantity}
              disabled={quantity <= 1 || !isInStock}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-[#F0F7FF] hover:text-[#1677FF] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Kurangi jumlah"
            >
              <Minus className="w-4 h-4 stroke-[2.5]" />
            </button>

            <input
              type="number"
              min="1"
              max={stockRemaining || 9999}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
              disabled={!isInStock}
              className="w-14 text-center font-bold text-sm text-[#0F172A] bg-transparent focus:outline-hidden disabled:opacity-40"
              aria-label="Jumlah pesanan"
            />

            <button
              type="button"
              onClick={incrementQuantity}
              disabled={!isInStock || quantity >= stockRemaining}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-[#F0F7FF] hover:text-[#1677FF] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
              aria-label="Tambah jumlah"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

          <div className="text-xs text-[#64748B]">
            {selectedVariant && (
              <span>
                Maksimal pembelian: <strong className="text-[#0F172A]">{stockRemaining} pcs</strong>
              </span>
            )}
          </div>
        </div>

        {validationErrors.quantity && (
          <p className="text-xs text-red-500 font-medium">{validationErrors.quantity}</p>
        )}
      </div>

      {/* 3. NOTES TEXTAREA (Catatan Khusus Percetakan) */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
          <FileEdit className="w-3.5 h-3.5 text-[#1677FF]" />
          <span>Catatan Khusus Percetakan (Opsional)</span>
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Tolong beri margin potong 2mm, potong per lembar rapi, dsb."
          className="w-full text-xs rounded-2xl border border-[#E2E8F0] p-3 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-hidden focus:border-[#1677FF] focus:ring-2 focus:ring-[#9ED9FF] bg-white transition-all resize-none"
        />
      </div>

      {/* 4. TOTAL SUB-PRICE & CTA ADD TO CART */}
      <div className="pt-2 border-t border-[#E2E8F0] space-y-3">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-bold text-[#64748B]">Total Perkiraan Biaya:</span>
          <div className="text-right">
            <span className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
              {totalPriceFormatted}
            </span>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={!isInStock}
          isLoading={isAddingToCart}
          fullWidth
          size="lg"
          leftIcon={<ShoppingCart className="w-5 h-5" />}
          className="rounded-full shadow-[0_8px_24px_rgba(22,119,255,0.35)]"
        >
          {isInStock ? 'Tambah ke Keranjang' : 'Stok Varian Habis'}
        </Button>
      </div>

      {/* 5. SUCCESS NOTIFICATION TOAST */}
      {successNotification && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 shadow-sm animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successNotification}</span>
        </div>
      )}
    </div>
  );
}
