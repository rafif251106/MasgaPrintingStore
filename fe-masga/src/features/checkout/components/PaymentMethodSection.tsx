'use client';

import React from 'react';
import { CreditCard, QrCode, Building2, CheckCircle2 } from 'lucide-react';
import type { PaymentMethod, PaymentBank } from '@/types/checkout';

interface PaymentMethodSectionProps {
  method: PaymentMethod;
  bank: PaymentBank;
  onSelectMethod: (method: PaymentMethod) => void;
  onSelectBank: (bank: PaymentBank) => void;
}

const VA_BANKS: { code: PaymentBank; name: string; desc: string }[] = [
  { code: 'bca', name: 'BCA Virtual Account', desc: 'Verifikasi instan 24 jam' },
  { code: 'mandiri', name: 'Mandiri Bill Payment', desc: 'Transfer via Livin Mandiri / ATM' },
  { code: 'bni', name: 'BNI Virtual Account', desc: 'Transfer via BNI Mobile / ATM' },
  { code: 'bri', name: 'BRI Virtual Account (BRIVA)', desc: 'Transfer via BRImo / ATM' },
];

export const PaymentMethodSection: React.FC<PaymentMethodSectionProps> = ({
  method,
  bank,
  onSelectMethod,
  onSelectBank,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-5">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
          <CreditCard className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Metode Pembayaran</h2>
          <p className="text-xs text-slate-500">Pilih channel pembayaran yang paling praktis</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Method 1: QRIS */}
        <div
          onClick={() => onSelectMethod('qris')}
          className={`p-4 rounded-xl border cursor-pointer transition ${
            method === 'qris'
              ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">QRIS (Semua E-Wallet & M-Banking)</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                    Otomatis & Cepat
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Scan kode QR instan menggunakan GoPay, OVO, Dana, ShopeePay, BCA Mobile, Livin, atau m-Banking lainnya.
                </p>
              </div>
            </div>
            {method === 'qris' && <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />}
          </div>
        </div>

        {/* Method 2: Virtual Account */}
        <div
          onClick={() => onSelectMethod('va')}
          className={`p-4 rounded-xl border cursor-pointer transition ${
            method === 'va'
              ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-sm text-slate-900">Transfer Virtual Account (VA)</span>
                <p className="text-xs text-slate-500 mt-1">
                  Dapatkan nomor virtual account unik untuk transfer via ATM, Internet Banking, atau Mobile Banking.
                </p>
              </div>
            </div>
            {method === 'va' && <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />}
          </div>

          {/* Bank Choices */}
          {method === 'va' && (
            <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-2">
              <span className="block text-xs font-semibold text-slate-700 mb-2">Pilih Bank:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {VA_BANKS.map((b) => {
                  const isSelected = bank === b.code;
                  return (
                    <div
                      key={b.code}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectBank(b.code);
                      }}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition flex items-center justify-between ${
                        isSelected
                          ? 'border-indigo-600 bg-white ring-1 ring-indigo-600'
                          : 'border-slate-200 bg-white/70 hover:bg-white'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-xs text-slate-900 block">{b.name}</span>
                        <span className="text-[10px] text-slate-500 block">{b.desc}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

