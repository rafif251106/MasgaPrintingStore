'use client';

import React from 'react';
import { Building2, Check, CreditCard, QrCode } from 'lucide-react';
import type { PaymentBank, PaymentMethod } from '@/types/checkout';

interface PaymentMethodSectionProps {
  method: PaymentMethod;
  bank: PaymentBank;
  amount: number;
  onSelectMethod: (method: PaymentMethod) => void;
  onSelectBank: (bank: PaymentBank) => void;
  enabledMethods?: string[];
  enabledBanks?: string[];
}

const VA_BANKS: { code: PaymentBank; name: string; shortName: string; description: string }[] = [
  { code: 'bca', name: 'BCA Virtual Account', shortName: 'BCA', description: 'Transfer melalui BCA' },
  { code: 'bni', name: 'BNI Virtual Account', shortName: 'BNI', description: 'Transfer melalui BNI' },
  { code: 'mandiri', name: 'Mandiri Virtual Account', shortName: 'Mandiri', description: 'Bayar melalui Livin’ atau ATM' },
  { code: 'bri', name: 'BRI Virtual Account', shortName: 'BRI', description: 'Bayar melalui BRImo atau ATM' },
];

function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export const PaymentMethodSection: React.FC<PaymentMethodSectionProps> = ({
  method,
  bank,
  amount,
  onSelectMethod,
  onSelectBank,
  enabledMethods,
  enabledBanks,
}) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <CreditCard className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-base font-bold text-slate-900">Metode Pembayaran</h2>
        <p className="mt-0.5 text-xs text-slate-500">Pilih cara pembayaran yang kamu inginkan</p>
      </div>
      <span className="ml-auto rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-600">Midtrans</span>
    </div>

    <div className="space-y-3">
      {(!enabledMethods || enabledMethods.includes('qris')) && <button
        type="button"
        aria-pressed={method === 'qris'}
        onClick={() => onSelectMethod('qris')}
        className={`w-full rounded-xl border p-4 text-left transition ${method === 'qris' ? 'border-indigo-600 bg-indigo-50/50 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
      >
        <div className="flex items-center gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${method === 'qris' ? 'bg-white text-indigo-600' : 'bg-emerald-50 text-emerald-700'}`}>
            <QrCode className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900">QRIS</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Scan & bayar</span>
            </span>
            <span className="mt-1 block text-xs text-slate-500">Bisa dibayar dari mobile banking atau e-wallet yang mendukung QRIS.</span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block text-[10px] font-medium uppercase tracking-wide text-slate-400">Total bayar</span>
            <span className="mt-0.5 block text-sm font-extrabold text-slate-900">{formatRupiah(amount)}</span>
          </span>
          <span className={`ml-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${method === 'qris' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-transparent'}`}>
            <Check className="h-3 w-3" />
          </span>
        </div>
      </button>}

      {(!enabledMethods || enabledMethods.includes('va')) && <div className={`rounded-xl border transition ${method === 'va' ? 'border-indigo-600 bg-indigo-50/30 ring-1 ring-indigo-600' : 'border-slate-200'}`}>
        <button
          type="button"
          aria-pressed={method === 'va'}
          onClick={() => onSelectMethod('va')}
          className="flex w-full items-center gap-3 p-4 text-left"
        >
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${method === 'va' ? 'bg-white text-indigo-600' : 'bg-blue-50 text-blue-700'}`}>
            <Building2 className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-slate-900">Virtual Account</span>
            <span className="mt-1 block text-xs text-slate-500">Pilih bank untuk mendapatkan nomor VA.</span>
          </span>
          <span className="shrink-0 text-right">
            <span className="block text-[10px] font-medium uppercase tracking-wide text-slate-400">Total bayar</span>
            <span className="mt-0.5 block text-sm font-extrabold text-slate-900">{formatRupiah(amount)}</span>
          </span>
          <span className={`ml-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${method === 'va' ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 text-transparent'}`}>
            <Check className="h-3 w-3" />
          </span>
        </button>

        {method === 'va' && (
          <div className="space-y-2 border-t border-slate-200/80 px-4 pb-4 pt-3">
            <p className="text-xs font-semibold text-slate-700">Pilih bank</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {VA_BANKS.filter((item) => !enabledBanks || enabledBanks.includes(item.code)).map((item) => {
                const selected = bank === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectBank(item.code)}
                    className={`flex min-h-[68px] items-center gap-3 rounded-lg border bg-white px-3 py-2.5 text-left transition ${selected ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-300'}`}
                  >
                    <span className={`flex h-8 min-w-10 items-center justify-center rounded-md px-1.5 text-[10px] font-extrabold ${selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {item.shortName}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-bold text-slate-900">{item.name}</span>
                      <span className="mt-0.5 block text-[10px] text-slate-500">{item.description}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-[9px] uppercase text-slate-400">Total</span>
                      <span className="block text-[11px] font-bold text-slate-800">{formatRupiah(amount)}</span>
                    </span>
                    {selected && <Check className="h-4 w-4 shrink-0 text-indigo-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>}
    </div>

    <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
      <span className="text-xs font-semibold text-slate-600">Total pembayaran</span>
      <span className="text-lg font-black text-indigo-700">{formatRupiah(amount)}</span>
    </div>
    <p className="mt-3 text-[10px] leading-relaxed text-slate-400">Pembayaran diproses dengan aman oleh Midtrans. Nominal yang ditampilkan sudah termasuk ongkos kirim.</p>
  </section>
);
