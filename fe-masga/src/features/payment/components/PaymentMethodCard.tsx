'use client';

import React, { useState } from 'react';
import { Copy, Check, ExternalLink, QrCode, Building2, Smartphone } from 'lucide-react';
import type { OrderPayment } from '@/types/payment';

interface PaymentMethodCardProps {
  payment: OrderPayment;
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

      {/* Instruksi */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 space-y-2">
        <p className="text-xs font-bold text-indigo-900">Cara Bayar via QRIS:</p>
        <ol className="space-y-1.5">
          {[
            'Buka aplikasi dompet digital Anda (GoPay, OVO, Dana, ShopeePay, dll.)',
            'Pilih menu "Bayar" atau "Scan QR"',
            'Klik tombol "Buka Halaman Pembayaran" di bawah',
            'Scan QR code yang muncul pada halaman Midtrans Snap',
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

      {payment.is_sandbox && payment.qr_string && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2">
          <p className="text-xs font-bold text-amber-950">QR Code Image URL untuk Sandbox</p>
          <p className="text-[11px] text-amber-900">
            Salin URL ini dan tempel pada QRIS Simulator Midtrans untuk menyelesaikan uji pembayaran.
          </p>
          <a
            href={payment.qr_string}
            target="_blank"
            rel="noopener noreferrer"
            className="block break-all text-[11px] text-blue-700 underline"
          >
            {payment.qr_string}
          </a>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyQrImageUrl}
              className="rounded-lg bg-amber-200 px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-300"
            >
              {copiedQrUrl ? 'URL tersalin' : 'Salin QR Code Image URL'}
            </button>
            <a
              href="https://simulator.sandbox.midtrans.com/openapi/qris/index"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Buka QRIS Simulator
            </a>
          </div>
        </div>
      )}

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

      {/* CTA Button */}
      {payment.redirect_url ? (
        <a
          href={payment.redirect_url}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm hover:shadow-indigo-200 transition-all flex items-center justify-center gap-2"
        >
          <QrCode className="w-4 h-4" />
          <span>Buka Halaman Pembayaran</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-80" />
        </a>
      ) : (
        <div className="p-3.5 bg-slate-100 rounded-xl text-xs text-slate-500 text-center">
          Tautan pembayaran tidak tersedia. Silakan hubungi dukungan pelanggan.
        </div>
      )}
    </div>
  );
}

function VaSection({ payment }: { payment: OrderPayment }) {
  const [copied, setCopied] = useState(false);
  const bankKey = (payment.bank || '').toLowerCase();
  const bankInfo = BANK_DISPLAY[bankKey] || { name: (payment.bank || 'BANK').toUpperCase(), color: '#1677FF' };

  const handleCopy = () => {
    if (payment.va_number) {
      navigator.clipboard.writeText(payment.va_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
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
          <p className="text-[11px] text-slate-500">Transfer ke nomor VA berikut</p>
        </div>
        <div
          className="ml-auto px-2.5 py-1 rounded-lg text-white text-xs font-black"
          style={{ backgroundColor: bankInfo.color }}
        >
          {bankInfo.name}
        </div>
      </div>

      {/* VA Number Display */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <p className="text-[11px] text-blue-700 font-medium mb-2">Nomor Virtual Account:</p>
        <div className="flex items-center justify-between bg-white rounded-lg px-3 py-2.5 border border-blue-200">
          <span className="text-lg font-mono font-black text-slate-900 tracking-widest">
            {payment.va_number || '—'}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!payment.va_number}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors ml-3"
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
          </button>
        </div>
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
            'Masukkan nomor VA di atas',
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

