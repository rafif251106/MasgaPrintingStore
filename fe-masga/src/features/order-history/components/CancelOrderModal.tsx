'use client';

import React, { useState } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import type { OrderHistoryOrder } from '@/types/orderHistory';

interface CancelOrderModalProps {
  order: OrderHistoryOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmCancel: (orderId: number, reason: string) => Promise<void>;
}

const COMMON_REASONS = [
  'Ingin mengubah alamat pengiriman',
  'Ingin mengubah varian atau ukuran stiker',
  'Ingin menambah produk ke pesanan',
  'Mengubah metode pembayaran',
  'Alasan lainnya',
];

export const CancelOrderModal: React.FC<CancelOrderModalProps> = ({
  order,
  isOpen,
  onClose,
  onConfirmCancel,
}) => {
  const [selectedReason, setSelectedReason] = useState(COMMON_REASONS[0]);
  const [additionalNote, setAdditionalNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !order) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const fullReason =
      selectedReason === 'Alasan lainnya' && additionalNote.trim()
        ? additionalNote.trim()
        : additionalNote.trim()
          ? `${selectedReason}: ${additionalNote.trim()}`
          : selectedReason;

    try {
      await onConfirmCancel(order.id, fullReason);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal membatalkan pesanan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#E2E8F0] overflow-hidden p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 p-2 text-[#94A3B8] hover:text-[#0F172A] rounded-xl hover:bg-[#F8FAFC] transition-colors"
          aria-label="Tutup modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4 ring-8 ring-red-50">
          <AlertTriangle className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-black text-[#0F172A] text-center">
          Batalkan Pesanan?
        </h3>
        <p className="text-xs text-[#64748B] text-center mt-1">
          Nomor Pesanan: <span className="font-bold text-[#0F172A]">{order.order_number}</span>
        </p>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Pilih Alasan Pembatalan
            </label>
            <div className="space-y-2">
              {COMMON_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                    selectedReason === reason
                      ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1677FF] font-semibold'
                      : 'border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A]'
                  }`}
                >
                  <input
                    type="radio"
                    name="cancel_reason"
                    value={reason}
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="accent-[#1677FF] w-3.5 h-3.5"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-1">
              Keterangan Tambahan (Opsional)
            </label>
            <textarea
              value={additionalNote}
              onChange={(e) => setAdditionalNote(e.target.value)}
              placeholder="Berikan catatan tambahan jika diperlukan..."
              rows={2}
              maxLength={200}
              className="w-full p-2.5 text-xs bg-[#F8FAFC] rounded-xl border border-[#CBD5E1] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:bg-white focus:outline-hidden transition-all resize-none"
            />
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors disabled:opacity-50"
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Membatalkan...</span>
                </>
              ) : (
                <span>Ya, Batalkan</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

