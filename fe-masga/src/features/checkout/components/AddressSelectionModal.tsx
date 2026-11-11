'use client';

import React from 'react';
import { MapPin, Check, Plus, X } from 'lucide-react';
import type { CustomerAddress } from '@/features/account/types/account';

interface AddressSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  addresses: CustomerAddress[];
  selectedAddressId: number | null;
  onSelectAddress: (address: CustomerAddress) => void;
  onSelectManualMode: () => void;
}

export const AddressSelectionModal: React.FC<AddressSelectionModalProps> = ({
  isOpen,
  onClose,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onSelectManualMode,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Pilih Alamat Pengiriman</h3>
            <p className="text-xs text-slate-500">
              Pilih dari daftar alamat tersimpan akun Anda
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Address List */}
        <div className="p-6 overflow-y-auto space-y-3.5 flex-1 divide-y divide-slate-100">
          {addresses.length === 0 ? (
            <div className="text-center py-8">
              <MapPin className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              <p className="text-sm text-slate-600 font-medium">Belum ada alamat tersimpan</p>
              <p className="text-xs text-slate-400 mt-1">
                Silakan gunakan formulir input manual di bawah ini.
              </p>
            </div>
          ) : (
            addresses.map((addr) => {
              const isSelected = selectedAddressId === addr.id;
              return (
                <div
                  key={addr.id}
                  onClick={() => {
                    onSelectAddress(addr);
                    onClose();
                  }}
                  className={`pt-3 first:pt-0 cursor-pointer p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-900">
                          {addr.recipient_name}
                        </span>
                        <span className="text-xs text-slate-500">({addr.phone})</span>
                        {addr.label && (
                          <span className="px-2 py-0.5 text-[10px] font-medium bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                            {addr.label}
                          </span>
                        )}
                        {addr.is_default && (
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded-full">
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {addr.full_address}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {addr.district ? `${addr.district}, ` : ''}{addr.city}, {addr.province} {addr.postal_code}
                      </p>
                    </div>

                    <div className="pt-1">
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-300" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              onSelectManualMode();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 py-2 px-3 rounded-lg hover:bg-indigo-50 transition"
          >
            <Plus className="w-4 h-4" />
            Tulis Alamat Baru Secara Manual
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-lg transition"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
};

