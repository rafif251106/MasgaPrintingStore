'use client';

import React from 'react';
import { ShieldCheck, ArrowRight, Loader2, Award, Zap } from 'lucide-react';

interface CheckoutSummaryCardProps {
  subtotal: number;
  shippingCost: number;
  totalWeightGram: number;
  itemCount: number;
  isLoading: boolean;
  onCheckout: () => void;
  disabled?: boolean;
}

export const CheckoutSummaryCard: React.FC<CheckoutSummaryCardProps> = ({
  subtotal,
  shippingCost,
  totalWeightGram,
  itemCount,
  isLoading,
  onCheckout,
  disabled = false,
}) => {
  const handlingFee = 0; // Bebas biaya layanan
  const grandTotal = subtotal + shippingCost + handlingFee;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm sticky top-24 space-y-5">
      <h3 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
        Ringkasan Belanja
      </h3>

      {/* Cost breakdown */}
      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-slate-600">
          <span>
            Total Harga ({itemCount} item)
          </span>
          <span className="font-semibold text-slate-900">
            Rp {subtotal.toLocaleString('id-ID')}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <div className="flex flex-col">
            <span>Total Ongkos Kirim</span>
            <span className="text-[11px] text-slate-400">
              Berat {totalWeightGram >= 1000 ? `${(totalWeightGram / 1000).toFixed(2)} kg` : `${totalWeightGram} g`}
            </span>
          </div>
          <span className="font-semibold text-slate-900">
            {shippingCost > 0 ? `Rp ${shippingCost.toLocaleString('id-ID')}` : 'Rp 0'}
          </span>
        </div>

        <div className="flex justify-between text-slate-600">
          <span>Biaya Layanan & Penanganan</span>
          <span className="font-semibold text-emerald-600 uppercase text-xs tracking-wider">
            Gratis (Rp 0)
          </span>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
          <span className="text-sm font-bold text-slate-900">Total Tagihan</span>
          <div className="text-right">
            <span className="text-xl font-black text-indigo-600 block">
              Rp {grandTotal.toLocaleString('id-ID')}
            </span>
            <span className="text-[10px] text-slate-400">Termasuk PPN & asuransi packing</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={onCheckout}
        disabled={disabled || isLoading}
        className="w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2 group cursor-pointer"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Memproses Pesanan...</span>
          </>
        ) : (
          <>
            <span>Bayar Sekarang</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </>
        )}
      </button>

      {/* Trust Badges */}
      <div className="pt-4 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Pembayaran Terverifikasi & Aman 100% via Midtrans</span>
        </div>
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-indigo-600 shrink-0" />
          <span>Garansi Cetak Tajam & Presisi Garis Potong</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500 shrink-0" />
          <span>Pengiriman Cepat Langsung dari Workshop Bandung</span>
        </div>
      </div>
    </div>
  );
};

