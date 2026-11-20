'use client';

import React from 'react';
import { CheckCircle2, X, LoaderCircle, AlertTriangle } from 'lucide-react';
import type { OrderHistoryOrder } from '@/types/orderHistory';

interface CompleteOrderModalProps {
  order: OrderHistoryOrder | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const CompleteOrderModal: React.FC<CompleteOrderModalProps> = ({
  order,
  isOpen,
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  if (!isOpen || !order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-emerald-100 space-y-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-2 border-b border-emerald-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                Konfirmasi Pesanan Diterima
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Pastikan paket stiker telah sampai dan sesuai.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="text-xs text-[#334155] space-y-3">
          <p>
            Apakah Anda yakin ingin menyelesaikan pesanan{' '}
            <strong className="text-[#0F172A] font-mono">{order.order_number}</strong>?
          </p>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-[11px] text-emerald-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              Setelah dikonfirmasi selesai, status pesanan akan menjadi <strong>Selesai</strong> dan dana transaksi akan diteruskan ke penjual.
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9]">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50 transition-colors cursor-pointer"
          >
            Periksa Kembali
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 shadow-xs transition-all cursor-pointer"
          >
            {isSubmitting && <LoaderCircle className="w-3.5 h-3.5 animate-spin" />}
            <span>Ya, Pesanan Selesai</span>
          </button>
        </div>
      </div>
    </div>
  );
};
