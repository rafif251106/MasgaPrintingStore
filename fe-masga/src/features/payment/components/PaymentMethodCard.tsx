'use client';

import React, { useState } from 'react';
import { Copy, Check, QrCode, Building2, Smartphone } from 'lucide-react';
import type { OrderPayment } from '@/types/payment';

interface PaymentMethodCardProps {
  payment: OrderPayment;
  onPaymentResult?: () => void;
}

const BANK_DISPLAY: Record<string, { name: string; color: string }> = {
  bca: { name: 'BCA', color: '#005CA9' },
  bni: { name: 'BNI', color: '#F68B1E' },
  mandiri: { name: 'Bank Mandiri', color: '#003087' },
  bri: { name: 'BRI', color: '#00529B' },
};

function QrisSection({ payment }: { payment: OrderPayment }) {
  const [copiedQrUrl, setCopiedQrUrl] = useState(false);

  const copyQrImageUrl = async () => {
    if (!payment.qr_string) return;
    await navigator.clipboard.writeText(payment.qr_string);
    setCopiedQrUrl(true);
    setTimeout(() => setCopiedQrUrl(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
          <QrCode className="w-4 h-4 text-indigo-600" />
        </div>
        <div>
          <span className="text-sm font-bold text-slate-900">Pembayaran QRIS</span>
          <p className="text-[11px] text-slate-500">Scan QR dengan aplikasi dompet digital Anda</p>
        </div>
      </div>

      {/* QR Code Display */}
      <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 flex flex-col items-center text-center space-y-3">
        {payment.qr_string ? (
          <>
            <div className="bg-white p-3 rounded-xl border border-indigo-100 shadow-xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={payment.qr_string}
                alt="QRIS Pembayaran"
                className="h-48 w-48 object-contain"
              />
            </div>
            <button
              type="button"
              onClick={copyQrImageUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 border border-indigo-200 hover:bg-indigo-50 transition-colors"
            >
              {copiedQrUrl ? (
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
          </>
        ) : (
          <p className="text-xs text-indigo-800 py-4">
            QR Code QRIS sedang disiapkan. Silakan klik <strong>Cek Status Pembayaran</strong> di bawah jika QR belum muncul.
          </p>
        )}
      </div>

      {/* Instruksi */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
        <p className="text-xs font-bold text-indigo-900">Cara Bayar via QRIS:</p>
        <ol className="space-y-1.5">
          {[
            'Buka aplikasi dompet digital Anda (GoPay, OVO, Dana, ShopeePay, dll.)',
            'Pilih menu "Bayar" atau "Scan QR"',
            'Pindai QR code yang tampil di halaman ini',
            'Pastikan nominal pembayaran sudah sesuai',
            'Konfirmasi pembayaran dan selesai',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-2 text-[11px] text-indigo-800">
              <span className="w-4 h-4 rounded-full bg-indigo-200 text-indigo-700 font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      {/* Supported Apps */}
      <div className="flex items-center gap-2 flex-wrap">
        <Smartphone className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-[11px] text-slate-500">Didukung:</span>
        {['GoPay', 'OVO', 'Dana', 'ShopeePay', 'LinkAja', 'i.saku'].map((app) => (
          <span
            key={app}
            className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-medium"
          >
            {app}
          </span>
        ))}
      </div>

    </div>
  );
}

function VaSection({ payment }: { payment: OrderPayment }) {
  const [copiedField, setCopiedField] = useState<'va' | 'biller' | null>(null);
  const bankKey = (payment.bank || '').toLowerCase();
  const bankInfo = BANK_DISPLAY[bankKey] || { name: (payment.bank || 'BANK').toUpperCase(), color: '#1677FF' };
  const isMandiri = bankKey === 'mandiri';

  // Mandiri echannel format from backend: "<biller_code> <bill_key>"
  const mandiriParts = isMandiri && payment.va_number ? payment.va_number.trim().split(/\s+/) : [];
  const billerCode = isMandiri ? (mandiriParts.length > 1 ? mandiriParts[0] : null) : null;
  const vaNumberValue = isMandiri
    ? (mandiriParts.length > 1 ? mandiriParts.slice(1).join(' ') : payment.va_number)
    : payment.va_number;

  const handleCopy = (value: string | null | undefined, field: 'va' | 'biller') => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
          <Building2 className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <span className="text-sm font-bold text-slate-900">Virtual Account {bankInfo.name}</span>
          <p className="text-[11px] text-slate-500">Tampilkan nomor VA di halaman ini untuk melanjutkan transfer</p>
        </div>
        <div
          className="ml-auto px-2.5 py-1 rounded-lg text-white text-xs font-black"
          style={{ backgroundColor: bankInfo.color }}
        >
          {bankInfo.name}
        </div>
      </div>

      {/* VA Number Display */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
        {isMandiri ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <p className="text-[11px] text-blue-700 font-medium mb-1.5">Kode Perusahaan (Biller Code):</p>
              <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-blue-200">
                <span className="text-base sm:text-lg font-mono font-black text-slate-900 tracking-wider break-all">
                  {billerCode || 'Menunggu...'}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(billerCode, 'biller')}
                  disabled={!billerCode}
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ml-2 shrink-0"
                >
                  {copiedField === 'biller' ? (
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
              </div>
            </div>

            <div>
              <p className="text-[11px] text-blue-700 font-medium mb-1.5">Nomor Virtual Account (Bill Key):</p>
              <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-blue-200">
                <span className="text-base sm:text-lg font-mono font-black text-slate-900 tracking-wider break-all">
                  {vaNumberValue || 'Menunggu...'}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(vaNumberValue, 'va')}
                  disabled={!vaNumberValue}
                  className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ml-2 shrink-0"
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
              </div>
            </div>
          </div>
        ) : (
          <div>
            <p className="text-[11px] text-blue-700 font-medium mb-2">Nomor Virtual Account:</p>
            <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-blue-200">
              <span className="text-base sm:text-lg font-mono font-black text-slate-900 tracking-widest break-all">
                {payment.va_number || 'Nomor VA muncul setelah tombol pembayaran ditekan'}
              </span>
              <button
                type="button"
                onClick={() => handleCopy(payment.va_number, 'va')}
                disabled={!payment.va_number}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ml-3 shrink-0"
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
            </div>
          </div>
        )}
        <p className="text-[11px] text-blue-600 mt-2 flex items-start gap-1">
          <span>⚠</span>
          <span>
            Pastikan kode bank sesuai. Transfer ke bank/nomor VA yang salah tidak dapat dikembalikan.
          </span>
        </p>
      </div>

      {/* Instruksi */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
        <p className="text-xs font-bold text-slate-800">Cara Transfer melalui m-Banking:</p>
        <ol className="space-y-1.5">
          {[
            `Login ke aplikasi mobile banking ${bankInfo.name} Anda`,
            'Pilih menu "Transfer" → "Virtual Account"',
            'Masukkan nomor VA yang ditampilkan setelah membuka pembayaran',
            'Pastikan nama penerima dan nominal sudah benar',
            'Konfirmasi dan selesaikan transaksi',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-2 text-[11px] text-slate-700">
              <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export const PaymentMethodCard: React.FC<PaymentMethodCardProps> = ({ payment }) => {
  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5">
      <h3 className="text-sm font-bold text-[#0F172A] mb-4">Instruksi Pembayaran</h3>
      {payment.method === 'qris' ? (
        <QrisSection payment={payment} />
      ) : (
        <VaSection payment={payment} />
      )}
    </div>
  );
};

