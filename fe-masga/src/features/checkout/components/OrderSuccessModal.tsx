'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  Copy,
  Check,
  ExternalLink,
  Clock,
  ArrowRight,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { CheckoutOrderResult } from '@/types/checkout';

interface OrderSuccessModalProps {
  orderResult: CheckoutOrderResult | null;
  onClose?: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ orderResult, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!orderResult) return null;

  const { order_number, grand_total, payment } = orderResult;

  const handleCopyVa = () => {
    if (payment.va_number) {
      navigator.clipboard.writeText(payment.va_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden text-center p-6 sm:p-8">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Success Icon */}
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 ring-8 ring-emerald-50">
          <CheckCircle className="w-10 h-10" />
        </div>

        <h3 className="text-xl font-black text-slate-900">Pesanan Berhasil Dibuat!</h3>
        <p className="text-xs text-slate-500 mt-1">
          Nomor Pesanan: <span className="font-bold text-slate-800">{order_number}</span>
        </p>

        {/* Amount & Expiry Banner */}
        <div className="my-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span>Total Tagihan:</span>
            <span className="text-lg font-black text-indigo-600">
              Rp {grand_total.toLocaleString('id-ID')}
            </span>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-500 pt-2 border-t border-slate-200">
            <span>Batas Pembayaran:</span>
            <span className="font-semibold text-amber-600 flex items-center gap-1 text-[11px]">
              <Clock className="w-3.5 h-3.5" /> 24 Jam
            </span>
          </div>
        </div>

        {/* Payment Specific Action */}
        {payment.method === 'qris' ? (
          <div className="space-y-3 mb-6">
            <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-xl text-left">
              <span className="text-xs font-bold text-indigo-950 block">Instruksi Pembayaran QRIS:</span>
              <p className="text-[11px] text-indigo-800 mt-0.5">
                Klik tombol di bawah untuk membuka jendela pembayaran Midtrans Snap dan scan QRIS menggunakan aplikasi pembayaran Anda.
              </p>
            </div>

            {payment.redirect_url ? (
              <a
                href={payment.redirect_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md hover:shadow-emerald-200 transition-all flex items-center justify-center gap-2"
              >
                <span>Buka Pembayaran QRIS</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            ) : (
              <div className="p-4 bg-slate-100 rounded-xl text-xs text-slate-600">
                Kode pembayaran telah disiapkan. Silakan cek detail di riwayat pesanan Anda.
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-left">
              <span className="text-xs font-bold text-blue-950 block">
                Nomor Virtual Account ({payment.bank ? payment.bank.toUpperCase() : 'BANK'}):
              </span>
              <div className="flex items-center justify-between mt-2 bg-white px-3 py-2 rounded-lg border border-blue-200">
                <span className="text-base font-mono font-bold text-slate-900 tracking-wider">
                  {payment.va_number || 'Nomor VA tersedia di halaman pembayaran Midtrans'}
                </span>
                {payment.va_number && <button
                  type="button"
                  onClick={handleCopyVa}
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>}
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Transfer dapat dilakukan melalui m-Banking, ATM, atau SMS Banking ke rekening VA di atas.
              </p>
            </div>
            {payment.redirect_url && (
              <a
                href={payment.redirect_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>Buka Pembayaran VA</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}

        {/* Navigation Links */}
        <div className="space-y-2">
          <Link
            href={`/pembayaran/${orderResult.order_id}`}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all flex items-center justify-center gap-2"
          >
            <span>Buka Halaman Pembayaran</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all block"
          >
            Kembali ke Beranda Belanja
          </Link>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Transaksi Anda terenkripsi dan dilindungi garansi Masga Print</span>
        </div>
      </div>
    </div>
  );
};

