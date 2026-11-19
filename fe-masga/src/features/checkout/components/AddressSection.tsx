'use client';

import React from 'react';
import { MapPin, Check, ChevronDown } from 'lucide-react';
import type { CustomerAddress } from '@/features/account/types/account';

interface AddressSectionProps {
  addresses: CustomerAddress[];
  selectedAddressId: number | null;
  onSelectAddress: (address: CustomerAddress) => void;
}

export const AddressSection: React.FC<AddressSectionProps> = ({
  addresses,
  selectedAddressId,
  onSelectAddress,
}) => (
  <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
    <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <MapPin className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-base font-bold text-slate-900">Alamat Pengiriman</h2>
        <p className="text-xs text-slate-500">Pilih alamat tersimpan dari profil Anda</p>
      </div>
    </div>

    <label htmlFor="checkout-address" className="mb-2 block text-xs font-semibold text-slate-700">
      Alamat tujuan
    </label>
    <div className="relative">
      <select
        id="checkout-address"
        value={selectedAddressId ?? ''}
        onChange={(event) => {
          const address = addresses.find((item) => item.id === Number(event.target.value));
          if (address) onSelectAddress(address);
        }}
        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-3.5 pr-10 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      >
        <option value="" disabled>Pilih alamat pengiriman</option>
        {addresses.map((address) => (
          <option key={address.id} value={address.id}>
            {address.label}{address.is_default ? ' (Alamat utama)' : ''} — {address.recipient_name}, {address.city}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
    </div>

    {addresses.map((address) => address.id === selectedAddressId && (
      <div key={address.id} className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white">
            <Check className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">{address.recipient_name}</span>
              <span className="text-xs text-slate-500">{address.phone}</span>
              {address.is_default && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Utama</span>}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{address.full_address}</p>
            <p className="mt-1 text-xs text-slate-500">{address.district ? `${address.district}, ` : ''}{address.city}, {address.province} {address.postal_code}</p>
          </div>
        </div>
      </div>
    ))}
  </section>
);
