'use client';

import React, { useState } from 'react';
import { StockAlertItem } from '@/types/stockAlert';
import { Package, X, Check, Loader2, ArrowUpRight, AlertTriangle } from 'lucide-react';
import Button from '@/components/ui/Button';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E2E8F0] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Restok Cepat Produk</h3>
              <p className="text-xs text-[#64748B]">Perbarui stok fisik varian bahan cetak</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Product & Variant Highlight */}
          <div className="p-4 rounded-2xl bg-[#F0F7FF] border border-[#C5E8FF] space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold text-[#1677FF] uppercase tracking-wider block">
                  Produk Stiker
                </span>
                <h4 className="text-sm font-black text-[#0F172A] mt-0.5">
                  {alertItem.product_name}
                </h4>
              </div>
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-white text-[#1677FF] border border-[#C5E8FF] shadow-2xs">
                {alertItem.size_label}
              </span>
            </div>

            <div className="pt-2 border-t border-[#C5E8FF]/60 flex items-center justify-between text-xs text-[#64748B]">
              <span>Stok Saat Tercatat:</span>
              <span className="font-bold text-red-600">
                {currentStock} pcs
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Batas Ambang Minimum:</span>
              <span className="font-semibold text-[#0F172A]">
                {alertItem.threshold} pcs
              </span>
            </div>
          </div>

          {/* Quick Preset Buttons */}
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-2">
              Tambah Stok Tambahan
            </label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[25, 50, 100, 200].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setAddedStock(num)}
                  className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                    addedStock === num
                      ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1677FF] shadow-2xs ring-1 ring-[#1677FF]'
                      : 'border-[#E2E8F0] hover:bg-slate-50 text-[#64748B]'
                  }`}
                >
                  +{num} pcs
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={addedStock}
                onChange={(e) => setAddedStock(Math.max(1, parseInt(e.target.value) || 0))}
                className="w-full px-4 py-2.5 text-sm font-bold rounded-xl border border-[#E2E8F0] focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/20 outline-hidden transition"
                placeholder="Jumlah restok..."
              />
              <span className="text-xs font-semibold text-[#64748B] shrink-0">pcs baru</span>
            </div>
          </div>

          {/* New Stock Preview */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-800">
              <ArrowUpRight className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-medium">Perkiraan Stok Setelah Restok:</span>
            </div>
            <span className="text-base font-black text-emerald-700">
              {targetStock} pcs
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl text-xs font-semibold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={submitting}
              leftIcon={submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              className="rounded-xl text-xs font-bold bg-[#1677FF] hover:bg-[#0F6AF0] text-white shadow-md shadow-[#1677FF]/20"
            >
              {submitting ? 'Menyimpan...' : 'Konfirmasi Restok'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

