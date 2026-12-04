'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, Plus, Minus, FileText, Palette, AlertCircle, Layers, Eye, X, ExternalLink } from 'lucide-react';
import { CartItem } from '@/types/cart';
import { formatRupiah } from '@/lib/api';
import { resolveApiAssetUrl } from '@/services/apiClient';

interface CartItemRowProps {
  item: CartItem;
  isSelected: boolean;
  isUpdating?: boolean;
  onToggleSelect: (id: number) => void;
  onUpdateQty: (id: number, newQty: number) => void;
  onDeleteRequest: (item: CartItem) => void;
}

export default function CartItemRow({
  item,
  isSelected,
  isUpdating = false,
  onToggleSelect,
  onUpdateQty,
  onDeleteRequest,
}: CartItemRowProps) {
  const [imgError, setImgError] = useState(false);
  const [showDesignPreview, setShowDesignPreview] = useState(false);

  // Extract core product and variant fields
  const productName =
    item.variant?.product?.name || item.product_name || `Produk Stiker #${item.variant_id}`;
  const productId = item.variant?.product?.id || item.variant?.product_id;
  const sizeLabel = item.variant?.size_label || 'Standar';
  const widthMm = item.variant?.width_mm;
  const heightMm = item.variant?.height_mm;
  const weightGram = item.variant?.weight_gram || 2;
  const availableStock = item.variant?.stock ?? 99;

  const unitPrice =
  item.unit_price ??
  (item.variant?.price !== undefined ? Number(item.variant.price) : 0);

const originalUnitPrice =
  item.pricing?.original_unit_price ?? unitPrice;

const discountedUnitPrice =
  item.pricing?.discounted_unit_price ?? unitPrice;

const subtotal =
  item.pricing?.final_subtotal ?? unitPrice * item.quantity;

const hasDiscount = item.pricing?.has_discount ?? false;

const discountPercentage = item.pricing?.discount_percentage ?? 0;

  // Determine thumbnail
  let displayImage = item.variant?.product?.image_url || item.product_image || '/images/products/astronaut.webp';
  if (item.design_type === 'template' && item.design_template?.image_url) {
    displayImage = item.design_template.image_url;
  } else if (item.design_type === 'custom' && item.design_file?.file_path) {
    displayImage = item.design_file.file_path;
  }
  displayImage = resolveApiAssetUrl(displayImage);

  const isCustom = item.design_type === 'custom';
  const customFileName = item.design_file?.original_name || 'Desain Kustom Pembeli';
  const customFileUrl = item.design_file?.file_path ? resolveApiAssetUrl(item.design_file.file_path) : null;
  const isPdfDesign = Boolean(
    item.design_file?.file_type?.toLowerCase().includes('pdf') ||
      customFileUrl?.toLowerCase().endsWith('.pdf')
  );
  const templateName = item.design_template?.name || 'Template Standar';

  const isMaxStockReached = item.quantity >= availableStock || item.quantity >= 99;

  return (
    <div
      className={`p-4 sm:p-5 rounded-3xl border transition-all duration-200 ${
        isSelected
          ? 'bg-white border-[#9ED9FF] shadow-sm ring-1 ring-[#1677FF]/15'
          : 'bg-white/80 border-[#E2E8F0] hover:border-[#CBD5E1]'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        {/* 1. Selection Checkbox & Product Image */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(item.id)}
            className="w-5 h-5 rounded-lg border-2 border-[#CBD5E1] text-[#1677FF] focus:ring-[#1677FF] focus:ring-offset-0 cursor-pointer accent-[#1677FF]"
            aria-label={`Pilih item ${productName}`}
          />

          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden shrink-0 flex items-center justify-center p-1.5">
            {!imgError && displayImage ? (
              <Image
                src={displayImage}
                alt={productName}
                width={96}
                height={96}
                className="w-full h-full object-contain rounded-xl transition-transform duration-200 hover:scale-105"
                unoptimized
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#94A3B8]">
                <Layers className="w-8 h-8 stroke-[1.5]" />
                <span className="text-[10px] mt-1 font-medium">Stiker</span>
              </div>
            )}

            {/* Design Type Pill on Image */}
            <span
              className={`absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold shadow-xs ${
                isCustom
                  ? 'bg-purple-600 text-white'
                  : 'bg-[#1677FF] text-white'
              }`}
            >
              {isCustom ? 'Custom' : 'Template'}
            </span>
          </div>

          {/* Mobile Title View */}
          <div className="sm:hidden flex-1 min-w-0">
            <Link
              href={productId ? `/produk/${productId}` : '/#katalog'}
              className="text-xs font-bold text-[#0F172A] hover:text-[#1677FF] line-clamp-2 transition-colors"
            >
              {productName}
            </Link>
            <span className="inline-block mt-1 text-[11px] font-semibold text-[#1677FF] bg-[#EAF4FF] px-2 py-0.5 rounded-full">
              {sizeLabel}
            </span>
            <div className="mt-1">
  {hasDiscount ? (
    <div>
      <p className="text-[10px] text-slate-400 line-through">
        {formatRupiah(originalUnitPrice)}
      </p>
      <p className="font-bold text-xs text-emerald-600">
        {formatRupiah(discountedUnitPrice)}
      </p>
      <span className="inline-block mt-1 text-[9px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded">
        Diskon {discountPercentage}%
      </span>
    </div>
  ) : (
    <p className="font-bold text-xs text-[#0F172A]">
      {formatRupiah(unitPrice)}
    </p>
  )}
</div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {isCustom ? (
                <>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-purple-50 border border-purple-200 px-2 py-0.5 text-[10px] font-medium text-purple-700 max-w-[160px]">
                    <FileText className="w-3 h-3 shrink-0" />
                    <span className="truncate">{customFileName}</span>
                  </span>
                  {customFileUrl && (
                    <button
                      type="button"
                      onClick={() => setShowDesignPreview(true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#EAF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#1677FF] hover:bg-[#C5E8FF] cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Lihat Desain</span>
                    </button>
                  )}
                </>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 border border-blue-200 px-2 py-0.5 text-[10px] font-medium text-[#1677FF] max-w-[180px]">
                  <Palette className="w-3 h-3 shrink-0" />
                  <span className="truncate">{templateName}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Item Details & Design Specs (Desktop View) */}
        <div className="flex-1 min-w-0 hidden sm:block space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              href={productId ? `/produk/${productId}` : '/#katalog'}
              className="text-sm font-bold text-[#0F172A] hover:text-[#1677FF] transition-colors truncate max-w-md block"
            >
              {productName}
            </Link>
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#1677FF] bg-[#EAF4FF] px-2 py-0.5 rounded-full border border-[#C5E8FF]">
              Ukuran: {sizeLabel}
              {widthMm && heightMm ? ` (${widthMm}×${heightMm} mm)` : ''}
            </span>

            <span className="text-[#94A3B8]">•</span>
            <span>Est. berat: {weightGram * item.quantity} gr</span>

            {availableStock < 20 && (
              <>
                <span className="text-[#94A3B8]">•</span>
                <span className="text-amber-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Sisa stok: {availableStock}
                </span>
              </>
            )}
          </div>

          {/* Design Details Badge */}
          <div className="pt-0.5 flex flex-wrap items-center gap-2">
            {isCustom ? (
              <>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 text-[11px] font-medium max-w-sm">
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">File: {customFileName}</span>
                </div>
                {customFileUrl && (
                  <button
                    type="button"
                    onClick={() => setShowDesignPreview(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#EAF4FF] border border-[#C5E8FF] text-[#1677FF] text-[11px] font-semibold hover:bg-[#C5E8FF]/60 transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lihat Desain</span>
                  </button>
                )}
              </>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-[#1677FF] text-[11px] font-medium max-w-sm">
                <Palette className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Template: {templateName}</span>
              </div>
            )}
          </div>
        </div>

        {/* 3. Unit Price & Quantity Stepper */}
        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
          {/* Unit Price (Desktop) */}
<div className="hidden sm:block text-right">
  <span className="text-[11px] text-[#64748B] block">Harga Satuan</span>

  {hasDiscount ? (
    <div>
      <div className="text-[10px] text-slate-400 line-through">
        {formatRupiah(originalUnitPrice)}
      </div>
      <div className="text-xs font-bold text-emerald-600">
        {formatRupiah(discountedUnitPrice)}
      </div>
      <span className="text-[9px] font-bold text-red-500">
        Diskon {discountPercentage}%
      </span>
    </div>
  ) : (
    <span className="text-xs font-semibold text-[#0F172A]">
      {formatRupiah(unitPrice)}
    </span>
  )}
</div>

          {/* Stepper */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1 shadow-2xs">
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                disabled={item.quantity <= 1 || isUpdating}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white hover:text-[#1677FF] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                aria-label="Kurangi kuantitas"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>

              <input
                type="number"
                min={1}
                max={Math.min(availableStock, 99)}
                value={item.quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!isNaN(val) && val >= 1 && val <= Math.min(availableStock, 99)) {
                    onUpdateQty(item.id, val);
                  }
                }}
                disabled={isUpdating}
                className="w-10 text-center font-bold text-xs text-[#0F172A] bg-transparent focus:outline-hidden"
                aria-label="Jumlah pesanan stiker"
              />

              <button
                type="button"
                onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                disabled={isMaxStockReached || isUpdating}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#0F172A] hover:bg-white hover:text-[#1677FF] disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                aria-label="Tambah kuantitas"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Subtotal */}
          <div className="text-right min-w-[90px]">
            <span className="text-[10px] text-[#64748B] block sm:hidden">Total:</span>
            <span className="text-xs sm:text-sm font-extrabold text-[#1677FF]">
  {formatRupiah(subtotal)}
</span>
          </div>

          {/* Remove Button */}
          <button
            type="button"
            onClick={() => onDeleteRequest(item)}
            disabled={isUpdating}
            className="p-2 text-[#94A3B8] hover:text-red-500 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
            aria-label={`Hapus ${productName} dari keranjang`}
          >
            <Trash2 className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      </div>

      {/* Modal Preview Desain Custom */}
      {showDesignPreview && customFileUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau desain ${customFileName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDesignPreview(false);
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-[#E2E8F0] bg-white p-4 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#0F172A] truncate">
                  Pratinjau Desain Custom
                </h3>
                <p className="text-xs text-[#64748B] truncate">{customFileName}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowDesignPreview(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                aria-label="Tutup pratinjau desain"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 min-h-[240px] max-h-[60dvh] overflow-hidden">
              {isPdfDesign ? (
                <div className="text-center space-y-3 py-6">
                  <FileText className="w-12 h-12 text-purple-600 mx-auto" />
                  <p className="text-xs text-[#475569]">
                    File desain berformat PDF. Klik tombol di bawah untuk membuka file.
                  </p>
                </div>
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={customFileUrl}
                  alt={customFileName}
                  className="max-h-[55dvh] w-auto object-contain rounded-xl"
                />
              )}
            </div>

            <div className="flex items-center justify-end gap-2">
              <a
                href={customFileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka File Asli</span>
              </a>
              <button
                type="button"
                onClick={() => setShowDesignPreview(false)}
                className="rounded-xl bg-[#1677FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F6AF0] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
