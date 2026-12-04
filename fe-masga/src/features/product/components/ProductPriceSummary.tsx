'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Plus, Minus, CheckCircle, AlertTriangle, FileEdit, X, Search } from 'lucide-react';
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
    clearSuccessNotification,
    incrementQuantity,
    decrementQuantity,
    setQuantity,
    setNotes,
    handleAddToCart,
  } = useProductConfig();

  const canOrder = Boolean(selectedVariant && isInStock);

  const variantPrices = product.variants
    .map((v) => Number(v.price))
    .filter((p) => Number.isFinite(p) && p > 0);
  const minPrice =
    variantPrices.length > 0 ? Math.min(...variantPrices) : Number(product.price_min || 0);
  const maxPrice =
    variantPrices.length > 0 ? Math.max(...variantPrices) : Number(product.price_max || minPrice);
  const defaultPriceLabel =
    minPrice === maxPrice
      ? formatRupiah(minPrice)
      : `${formatRupiah(minPrice)} – ${formatRupiah(maxPrice)}`;

  const calculatedUnitPrice = selectedVariant ? Number(selectedVariant.price) : 0;
  const calculatedTotalPrice = calculatedUnitPrice * (quantity || 1);
  const displayTotalPrice = selectedVariant
    ? formatRupiah(calculatedTotalPrice)
    : defaultPriceLabel;

  return (
    <div className={`space-y-4 sm:space-y-5 ${className}`}>
      {/* Jumlah Pesanan */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 sm:rounded-2xl sm:px-4 sm:py-3">
        <div className="min-w-0">
          <label
            htmlFor="product-quantity-input"
            className="block text-xs font-bold text-[#0F172A] sm:text-sm"
          >
            Jumlah
          </label>
          {selectedVariant ? (
            <span
              className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium ${
                isInStock ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {isInStock ? (
                <CheckCircle className="h-3 w-3 shrink-0" />
              ) : (
                <AlertTriangle className="h-3 w-3 shrink-0" />
              )}
              <span>{isInStock ? `Stok tersedia: ${stockRemaining} pcs` : 'Stok habis'}</span>
            </span>
          ) : (
            <span className="mt-0.5 block text-[11px] text-[#64748B]">
              Pilih varian untuk atur jumlah
            </span>
          )}
        </div>

        <div className="inline-flex shrink-0 items-center overflow-hidden rounded-xl border border-[#CBD5E1] bg-white shadow-2xs">
          <button
            type="button"
            onClick={decrementQuantity}
            disabled={!canOrder || quantity <= 1}
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#0F172A] transition-colors hover:bg-[#F0F7FF] hover:text-[#1677FF] disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10"
            aria-label="Kurangi jumlah"
          >
            <Minus className="h-3.5 w-3.5 stroke-[2.5] sm:h-4 sm:w-4" />
          </button>
          <input
            id="product-quantity-input"
            type="number"
            min="1"
            max={stockRemaining || 9999}
            value={quantity}
            onChange={(event) => setQuantity(parseInt(event.target.value, 10))}
            disabled={!canOrder}
            className="h-9 w-11 border-x border-[#E2E8F0] bg-white text-center text-xs font-bold text-[#0F172A] focus:outline-hidden disabled:opacity-40 sm:h-10 sm:w-12 sm:text-sm [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            aria-label="Jumlah pesanan"
          />
          <button
            type="button"
            onClick={incrementQuantity}
            disabled={!canOrder || quantity >= stockRemaining}
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#0F172A] transition-colors hover:bg-[#F0F7FF] hover:text-[#1677FF] disabled:cursor-not-allowed disabled:opacity-40 sm:h-10 sm:w-10"
            aria-label="Tambah jumlah"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5] sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>

      {validationErrors.quantity && (
        <p className="text-xs font-medium text-red-500">{validationErrors.quantity}</p>
      )}

      {/* Catatan */}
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

      {/* Desktop Action */}
      <div className="hidden items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4 lg:flex">
        <div className="ml-auto mr-2 min-w-0 text-right">
          <span className="block text-xs font-semibold text-[#64748B]">
            {selectedVariant ? `Total (${quantity} pcs)` : 'Kisaran Harga'}
          </span>
          <span className="block truncate text-lg font-black tracking-tight text-[#1677FF] xl:text-xl">
            {displayTotalPrice}
          </span>
        </div>
        <Button
          type="button"
          onClick={handleAddToCart}
          disabled={!canOrder}
          isLoading={isAddingToCart}
          size="md"
          leftIcon={<ShoppingCart className="h-4 w-4" />}
          className={`shrink-0 rounded-full px-6 py-3 font-bold shadow-[0_8px_24px_rgba(22,119,255,0.35)] ${
            !canOrder
              ? 'border-slate-200 bg-slate-200 text-slate-500 shadow-none hover:bg-slate-200 hover:shadow-none'
              : ''
          }`}
        >
          {!selectedVariant ? 'Pilih Varian' : isInStock ? 'Tambah ke Keranjang' : 'Stok Habis'}
        </Button>
      </div>

      {successNotification && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-to-cart-success-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs animate-fadeIn"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              clearSuccessNotification();
            }
          }}
        >
          <div className="relative w-full max-w-sm rounded-3xl border border-[#E2E8F0] bg-white p-6 text-center shadow-2xl space-y-4">
            <button
              type="button"
              onClick={clearSuccessNotification}
              aria-label="Tutup notifikasi"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
              <CheckCircle className="h-8 w-8" />
            </div>

            <div className="space-y-1.5">
              <h3
                id="add-to-cart-success-title"
                className="text-base font-extrabold text-[#0F172A]"
              >
                Masuk ke Keranjang!
              </h3>
              <p className="text-xs leading-relaxed text-[#64748B]">
                {successNotification}
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-2">
              <Link
                href="/#katalog"
                onClick={clearSuccessNotification}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Lanjut Cari Produk</span>
              </Link>
              <Link
                href="/keranjang"
                onClick={clearSuccessNotification}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1677FF] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0F6AF0]"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                <span>Cek Keranjang</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
