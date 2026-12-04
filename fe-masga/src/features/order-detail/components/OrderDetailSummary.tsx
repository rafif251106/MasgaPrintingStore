'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import type { OrderHistoryOrder } from '@/types/orderHistory';

interface OrderDetailSummaryProps {
  order: OrderHistoryOrder;
  onOpenCancelModal: () => void;
  onOpenCompleteModal: () => void;
}

function formatCurrency(amount: number | string): string {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export const OrderDetailSummary: React.FC<OrderDetailSummaryProps> = ({
  order,
  onOpenCancelModal,
  onOpenCompleteModal,
}) => {
  const subtotal = Number(order.subtotal) || 0;
  const discountTotal = Number(order.discount_total) || 0;
  const shippingCost = Number(order.shipping_cost) || 0;
  const grandTotal = Number(order.grand_total) || 0;

  const isUnpaid = order.status === 'belum_bayar' || order.status === 'menunggu_verifikasi';
  const canCancel = order.status === 'belum_bayar';
  const canComplete = order.status === 'dikirim';

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      <h3 className="text-sm sm:text-base font-bold text-[#0F172A] pb-3 border-b border-[#F1F5F9]">
        Ringkasan Pembayaran
      </h3>

      <div className="space-y-2.5 text-xs">
        <div className="flex items-center justify-between text-[#64748B]">
          <span>Subtotal Produk ({order.items?.length || 0} item)</span>
          <span className="font-semibold text-[#0F172A]">{formatCurrency(subtotal)}</span>
        </div>

        {discountTotal > 0 && (
          <div className="flex items-center justify-between text-emerald-600 font-semibold">
            <span>Total Potongan Diskon</span>
            <span>-{formatCurrency(discountTotal)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-[#64748B]">
          <span>Ongkos Kirim Ekspedisi</span>
          <span className="font-semibold text-[#0F172A]">{formatCurrency(shippingCost)}</span>
        </div>

        <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-sm sm:text-base font-black">
          <span className="text-[#0F172A]">Total Pembayaran</span>
          <span className="text-[#1677FF] text-base sm:text-lg">{formatCurrency(grandTotal)}</span>
        </div>
      </div>

      {/* Aksi Pesanan Berdasarkan Status */}
      <div className="pt-3 border-t border-[#F1F5F9] flex flex-col gap-2.5">
        {isUnpaid && (
          <>
            <Link
              href={`/pembayaran/${order.id}`}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer"
            >
              <span>Bayar Sekarang</span>
              <ExternalLink className="w-4 h-4" />
            </Link>

            {canCancel && (
              <button
                type="button"
                onClick={onOpenCancelModal}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-red-200 text-red-600 hover:bg-red-50 active:bg-red-100 text-xs font-bold transition-colors cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Batalkan Pesanan Ini</span>
              </button>
            )}
          </>
        )}

        {canComplete && (
          <button
            type="button"
            onClick={onOpenCompleteModal}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition-all shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Konfirmasi Pesanan Diterima</span>
          </button>
        )}

        {!isUnpaid && !canComplete && (
          <Link
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-[#CBD5E1] bg-white text-xs sm:text-sm font-bold text-[#0F172A] hover:bg-[#F8FAFC] shadow-2xs transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#64748B]" />
            <span>Pesan Lagi</span>
          </Link>
        )}
      </div>
    </div>
  );
};
