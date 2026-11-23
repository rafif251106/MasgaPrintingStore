'use client';

import React from 'react';
import { ShoppingCart, Plus, Minus, CheckCircle, AlertTriangle, FileEdit } from 'lucide-react';
import Button from '@/components/ui/Button';
import { ProductPriceSummaryProps } from '../types';
import { useProductConfig } from '../hooks/useProductConfig';
import { formatRupiah } from '@/lib/api';

export default function ProductPriceSummary({ className = '' }: ProductPriceSummaryProps) {
  const {
    product,
    selectedVariant,
    quantity,
    notes,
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

  const canOrder = Boolean(selectedVariant && isInStock);
  const activePrices = product.variants.filter((variant) => variant.is_active).map((variant) => variant.price);
  const prices = activePrices.length ? activePrices : product.variants.map((variant) => variant.price);
  const priceMin = prices.length ? Math.min(...prices) : product.price_min || 0;
  const priceMax = prices.length ? Math.max(...prices) : product.price_max || priceMin;
  const displayPrice = selectedVariant
    ? formatRupiah(selectedVariant.price)
    : priceMin === priceMax
      ? formatRupiah(priceMin)
      : `${formatRupiah(priceMin)} – ${formatRupiah(priceMax)}`;

  const calculatedUnitPrice = selectedVariant
    ? Number(selectedVariant.price)
    : priceMin;
  const calculatedTotalPrice = calculatedUnitPrice * (quantity || 1);
  const displayTotalPrice = selectedVariant
    ? formatRupiah(calculatedTotalPrice)
    : priceMin === priceMax
      ? formatRupiah(priceMin * (quantity || 1))
      : `${formatRupiah(priceMin * (quantity || 1))} – ${formatRupiah(priceMax * (quantity || 1))}`;

  return (
    <div className={`space-y-4 sm:space-y-5 ${className}`}>
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 sm:rounded-2xl sm:p-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <label className="shrink-0 text-[11px] font-bold text-[#0F172A] sm:text-xs">Jumlah</label>
          <div className="inline-flex shrink-0 items-center rounded-lg border border-[#D7E0EA] bg-white p-0.5 shadow-sm sm:rounded-xl sm:p-1">
            <button
              type="button"
              onClick={decrementQuantity}
              disabled={!canOrder || quantity <= 1}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#0F172A] transition hover:bg-[#F0F7FF] hover:text-[#1677FF] disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9 sm:rounded-lg"
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-3.5 w-3.5 stroke-[2.5] sm:h-4 sm:w-4" />
            </button>
            <input
              type="number"
              min="1"
              max={stockRemaining || 9999}
              value={quantity}
              onChange={(event) => setQuantity(parseInt(event.target.value, 10))}
              disabled={!canOrder}
              className="w-9 border-x border-slate-100 bg-transparent text-center text-xs font-bold text-[#0F172A] focus:outline-hidden disabled:opacity-40 sm:w-11 sm:text-sm"
              aria-label="Jumlah pesanan"
            />
            <button
              type="button"
              onClick={incrementQuantity}
              disabled={!canOrder || quantity >= stockRemaining}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#0F172A] transition hover:bg-[#F0F7FF] hover:text-[#1677FF] disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:w-9 sm:rounded-lg"
              aria-label="Tambah jumlah"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5] sm:h-4 sm:w-4" />
            </button>
          </div>
        </div>

        {selectedVariant && (
          <span className={`inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold sm:text-xs ${isInStock ? 'text-emerald-700' : 'text-red-600'}`}>
            {isInStock ? <CheckCircle className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
            {isInStock ? `${stockRemaining} pcs` : 'Stok habis'}
          </span>
        )}
      </div>

      {validationErrors.quantity && <p className="text-xs font-medium text-red-500">{validationErrors.quantity}</p>}

      <div className="space-y-1.5">
        <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0F172A] sm:text-xs">
          <FileEdit className="h-3.5 w-3.5 text-[#1677FF]" />
          <span>Catatan Khusus Percetakan (Opsional)</span>
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Contoh: margin potong 2 mm, potong per lembar, dan lainnya."
          className="w-full resize-none rounded-xl border border-[#E2E8F0] bg-white p-2.5 text-[11px] text-[#0F172A] transition placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:outline-hidden focus:ring-2 focus:ring-[#9ED9FF] sm:rounded-2xl sm:p-3 sm:text-xs"
        />
      </div>

      <div className="hidden items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4 lg:flex">
        <div className="ml-auto mr-2 min-w-0 text-right">
          <span className="block text-xs font-semibold text-[#64748B]">Total ({quantity} pcs)</span>
          <span className="block truncate text-lg font-black tracking-tight text-[#1677FF] xl:text-xl">{displayTotalPrice}</span>
        </div>
        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={!canOrder}
          isLoading={isAddingToCart}
          size="md"
          leftIcon={<ShoppingCart className="h-4 w-4" />}
          className={`shrink-0 rounded-full px-6 py-3 font-bold shadow-[0_8px_24px_rgba(22,119,255,0.35)] ${!canOrder ? 'border-slate-200 bg-slate-200 text-slate-500 shadow-none hover:bg-slate-200 hover:shadow-none' : ''}`}
        >
          {!selectedVariant ? 'Pilih Varian' : isInStock ? 'Tambah ke Keranjang' : 'Stok Habis'}
        </Button>
      </div>

      {successNotification && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 shadow-sm animate-fadeIn">
          <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
          <span className="font-semibold">{successNotification}</span>
        </div>
      )}
    </div>
  );
}
