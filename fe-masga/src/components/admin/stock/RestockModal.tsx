'use client';

import React, { useState } from 'react';
import { StockAlertItem } from '@/types/stockAlert';
import { Package, X, Check, Loader2, ArrowUpRight, AlertTriangle } from 'lucide-react';

interface RestockModalProps {
  isOpen: boolean;
  onClose: () => void;
  alertItem: StockAlertItem | null;
  onConfirmRestock: (productId: number, variantId: number, newStock: number) => Promise<boolean>;
}

export default function RestockModal({
  isOpen,
  onClose,
  alertItem,
  onConfirmRestock,
}: RestockModalProps) {
  const [addedStock, setAddedStock] = useState<number>(50);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen || !alertItem) return null;

  const currentStock = alertItem.stock_at_alert;
  const targetStock = currentStock + addedStock;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (addedStock <= 0) {
      setErrorMsg('Jumlah penambahan stok minimal 1.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const success = await onConfirmRestock(
      alertItem.product_id,
      alertItem.variant_id,
      addedStock
    );

    setSubmitting(false);
    if (success) {
      onClose();
    } else {
      setErrorMsg('Gagal memperbarui stok produk. Silakan coba beberapa saat lagi.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-2xl sm:rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">Tambah Stok</h3>
              <p className="text-xs text-[#64748B] truncate">
                {alertItem.product_name} · {alertItem.size_label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup dialog restok"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 p-4 sm:p-6">
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-bold text-[#0F172A]">{alertItem.product_name}</h4>
              <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-lg bg-[#EAF4FF] text-[#1677FF] shrink-0">
                {alertItem.size_label}
              </span>
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
              <span>Stok Saat Tercatat</span>
              <span className="font-bold text-red-600">{currentStock} pcs</span>
            </div>

            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Batas Minimum</span>
              <span className="font-semibold text-[#0F172A]">{alertItem.threshold} pcs</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-2">
              Jumlah Penambahan Stok
            </label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[25, 50, 100, 200].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setAddedStock(num)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    addedStock === num
                      ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1677FF]'
                      : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#475569]'
                  }`}
                >
                  +{num}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={addedStock}
                onChange={(e) => setAddedStock(Math.max(1, parseInt(e.target.value, 10) || 0))}
                className="w-full px-3.5 py-2.5 text-sm font-bold rounded-xl border border-[#CBD5E1] text-[#0F172A] focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15 outline-hidden transition"
                placeholder="Jumlah restok..."
              />
              <span className="text-xs font-semibold text-[#64748B] shrink-0">pcs</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-800">
              <ArrowUpRight className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-medium">Perkiraan Stok Setelah Restok</span>
            </div>
            <span className="text-sm sm:text-base font-black text-emerald-700">
              {targetStock} pcs
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="w-full sm:w-auto rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC] disabled:opacity-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{submitting ? 'Menyimpan...' : 'Konfirmasi Restok'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
