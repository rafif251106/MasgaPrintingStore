'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle,
  Copy,
  Check,
  Clock,
  ShieldCheck,
  X,
  QrCode,
  Building2,
  ExternalLink,
} from 'lucide-react';
import type { CheckoutOrderResult } from '@/types/checkout';

interface OrderSuccessModalProps {
  orderResult: CheckoutOrderResult | null;
  onClose?: () => void;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ orderResult, onClose }) => {
  const [copiedField, setCopiedField] = useState<'va' | 'biller' | 'qr' | null>(null);

  if (!orderResult) return null;

  const { order_id, order_number, grand_total, payment } = orderResult;
  const bankKey = (payment.bank || '').toLowerCase();
  const isMandiri = bankKey === 'mandiri';
  const mandiriParts = isMandiri && payment.va_number ? payment.va_number.trim().split(/\s+/) : [];
  const billerCode = isMandiri ? (mandiriParts.length > 1 ? mandiriParts[0] : null) : null;
  const vaNumberValue = isMandiri
    ? (mandiriParts.length > 1 ? mandiriParts.slice(1).join(' ') : payment.va_number)
    : payment.va_number;

  const handleCopy = async (value: string | null | undefined, field: 'va' | 'biller' | 'qr') => {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-x-hidden overflow-y-auto rounded-3xl border border-slate-100 bg-white p-5 text-center shadow-2xl sm:p-8">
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
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 sm:mb-4 ring-8 ring-emerald-50">
          <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>

        <h3 className="text-lg sm:text-xl font-black text-slate-900">Pesanan Berhasil Dibuat!</h3>
        <p className="text-xs text-slate-500 mt-1">
          Nomor Pesanan: <span className="font-bold text-slate-800">{order_number}</span>
        </p>

        {/* Amount & Expiry Banner */}
        <div className="my-4 sm:my-5 p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-left space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-500">
            <span>Total Tagihan:</span>
            <span className="text-base sm:text-lg font-black text-indigo-600">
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
          <div className="space-y-3 mb-5">
            <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-2xl flex flex-col items-center text-center space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                <QrCode className="w-4 h-4 text-indigo-600" />
                <span>Scan Kode QRIS untuk Membayar</span>
              </div>

              {payment.qr_string ? (
                <>
                  <div className="bg-white p-3 rounded-xl border border-indigo-100 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={payment.qr_string}
                      alt="QRIS Pembayaran"
                      className="h-48 w-48 sm:h-52 sm:w-52 object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(payment.qr_string, 'qr')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 border border-indigo-200 hover:bg-indigo-50 transition-colors"
                  >
                    {copiedField === 'qr' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">URL QR Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin URL QR</span>
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-indigo-800">
                    Buka GoPay, OVO, DANA, ShopeePay, atau m-Banking lalu scan QR di atas.
                  </p>
                </>
              ) : (
                <p className="text-xs text-indigo-800 py-2">
                  QR Code QRIS sedang disiapkan. Silakan buka halaman detail pembayaran untuk memuat QR terbaru.
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3 mb-5">
            <div className="p-3.5 sm:p-4 bg-blue-50 border border-blue-200 rounded-2xl text-left space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-950">
                <Building2 className="w-4 h-4 text-blue-600" />
                <span>Virtual Account ({payment.bank ? payment.bank.toUpperCase() : 'BANK'})</span>
              </div>

              {isMandiri ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <p className="text-[11px] text-blue-700 font-medium mb-1">Kode Perusahaan (Biller Code):</p>
                    <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-blue-200">
                      <span className="text-sm sm:text-base font-mono font-bold text-slate-900 tracking-wider break-all">
                        {billerCode || 'Menunggu...'}
                      </span>
                      {billerCode && (
                        <button
                          type="button"
                          onClick={() => handleCopy(billerCode, 'biller')}
                          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 ml-2 shrink-0"
                        >
                          {copiedField === 'biller' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-[11px] text-blue-700 font-medium mb-1">Nomor Virtual Account (Bill Key):</p>
                    <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-blue-200">
                      <span className="text-sm sm:text-base font-mono font-bold text-slate-900 tracking-wider break-all">
                        {vaNumberValue || 'Menunggu...'}
                      </span>
                      {vaNumberValue && (
                        <button
                          type="button"
                          onClick={() => handleCopy(vaNumberValue, 'va')}
                          className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 ml-2 shrink-0"
                        >
                          {copiedField === 'va' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-white px-3 py-2.5 rounded-lg border border-blue-200">
                  <span className="text-sm sm:text-base font-mono font-bold text-slate-900 tracking-wider break-all">
                    {payment.va_number || 'Menunggu nomor VA...'}
                  </span>
                  {payment.va_number && (
                    <button
                      type="button"
                      onClick={() => handleCopy(payment.va_number, 'va')}
                      className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 ml-2 shrink-0"
                    >
                      {copiedField === 'va' ? (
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
                    </button>
                  )}
                </div>
              )}

              <p className="text-[11px] text-slate-600">
                Transfer dapat dilakukan melalui m-Banking, ATM, atau internet banking ke rekening VA di atas.
              </p>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Link
            href={`/pembayaran/${order_id}`}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white transition"
          >
            <span>Lihat Halaman Pembayaran &amp; Cek Status</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              Tutup
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Transaksi Anda terenkripsi dan dilindungi garansi Masga Print</span>
        </div>
      </div>
    </div>
  );
};
