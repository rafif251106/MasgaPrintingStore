'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  QrCode,
  Building,
  CheckCircle2,
  Clock,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import type { OrderHistoryOrder, OrderHistoryPayment } from '@/types/orderHistory';

interface OrderDetailPaymentProps {
  order: OrderHistoryOrder;
  payment?: OrderHistoryPayment | null;
}

function formatCurrency(amount: number | string): string {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

function formatDateIndo(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export const OrderDetailPayment: React.FC<OrderDetailPaymentProps> = ({ order, payment }) => {
  const [copiedVA, setCopiedVA] = useState(false);
  const isUnpaid = order.status === 'belum_bayar' || order.status === 'menunggu_verifikasi';
  const isPaid = order.status !== 'belum_bayar' && order.status !== 'menunggu_verifikasi' && order.status !== 'batal' && order.status !== 'dibatalkan';

  const methodLabel =
    payment?.method === 'qris'
      ? 'QRIS (Semua E-Wallet & Mobile Banking)'
      : payment?.method === 'va'
      ? `Virtual Account (${payment.bank ? payment.bank.toUpperCase() : 'Bank'})`
      : payment?.method
      ? payment.method.toUpperCase()
      : 'Transfer Bank / Online';

  const handleCopyVA = () => {
    if (!payment?.va_number) return;
    navigator.clipboard.writeText(payment.va_number);
    setCopiedVA(true);
    setTimeout(() => setCopiedVA(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center shrink-0">
            <CreditCard className="w-4 h-4" />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
            Informasi Pembayaran
          </h3>
        </div>

        {/* Badge Status Pembayaran */}
        <div className="flex items-center gap-1.5">
          {isPaid ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Lunas</span>
            </span>
          ) : isUnpaid ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
              <Clock className="w-3.5 h-3.5" />
              <span>Menunggu Pembayaran</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-300">
              <span>Batal</span>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Metode Pembayaran */}
        <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
            Metode Pembayaran
          </span>
          <div className="flex items-center gap-2">
            {payment?.method === 'qris' ? (
              <QrCode className="w-4 h-4 text-[#1677FF]" />
            ) : (
              <Building className="w-4 h-4 text-[#1677FF]" />
            )}
            <span className="font-bold text-[#0F172A]">{methodLabel}</span>
          </div>
          {order.paid_at && (
            <p className="text-[11px] text-[#64748B] pt-0.5">
              Dibayar pada: {formatDateIndo(order.paid_at)}
            </p>
          )}
        </div>

        {/* Total yang Harus Dibayar */}
        <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
            Nominal Tagihan
          </span>
          <span className="text-base sm:text-lg font-black text-[#1677FF] block">
            {formatCurrency(payment?.amount || order.grand_total)}
          </span>
          <p className="text-[11px] text-[#64748B]">
            Termasuk subtotal produk stiker dan tarif ongkos kirim
          </p>
        </div>
      </div>

      {/* Rincian VA jika unpaid */}
      {isUnpaid && payment?.va_number && (
        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
              Nomor Rekening Virtual Account ({payment.bank?.toUpperCase()})
            </span>
            <span className="font-mono text-base font-black text-[#0F172A]">
              {payment.va_number}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyVA}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] shadow-2xs transition-colors cursor-pointer"
          >
            {copiedVA ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Salin Nomor VA</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* CTA Bayar Sekarang jika unpaid */}
      {isUnpaid && (
        <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-[#1677FF]/10 to-blue-500/10 border border-[#1677FF]/20">
          <div className="text-xs text-[#0F172A]">
            <p className="font-bold">Lakukan Pembayaran Sekarang</p>
            <p className="text-[#64748B] text-[11px]">
              Klik tombol di samping untuk membuka halaman instruksi pembayaran QRIS atau Virtual Account.
            </p>
          </div>

          <Link
            href={`/pembayaran/${order.id}`}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <span>Buka Pembayaran</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
};
