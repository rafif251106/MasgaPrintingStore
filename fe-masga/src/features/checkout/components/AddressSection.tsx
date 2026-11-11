'use client';

import React from 'react';
import { MapPin, Phone, User, Building, Navigation } from 'lucide-react';
import type { CustomerAddress } from '@/features/account/types/account';
import { AddressSelectionModal } from './AddressSelectionModal';

export interface AddressFormData {
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  postal_code: string;
}

interface AddressSectionProps {
  addressData: AddressFormData;
  onChange: (field: keyof AddressFormData, value: string) => void;
  errors?: Partial<Record<keyof AddressFormData, string>>;
  savedAddresses: CustomerAddress[];
  selectedSavedAddressId: number | null;
  onSelectSavedAddress: (address: CustomerAddress) => void;
  isManualMode: boolean;
  onSetManualMode: (manual: boolean) => void;
}

export const AddressSection: React.FC<AddressSectionProps> = ({
  addressData,
  onChange,
  errors = {},
  savedAddresses,
  selectedSavedAddressId,
  onSelectSavedAddress,
  isManualMode,
  onSetManualMode,
}) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const activeSavedAddress = savedAddresses.find((a) => a.id === selectedSavedAddressId);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Alamat Pengiriman</h2>
            <p className="text-xs text-slate-500">Tentukan tujuan pengiriman hasil cetak stiker</p>
          </div>
        </div>

        {savedAddresses.length > 0 && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50/60 hover:bg-indigo-100/60 py-1.5 px-3 rounded-lg transition"
          >
            {activeSavedAddress && !isManualMode ? 'Ganti Alamat' : 'Pilih Alamat Tersimpan'}
          </button>
        )}
      </div>

      {/* Selected Saved Address Preview */}
      {!isManualMode && activeSavedAddress ? (
        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-4 relative">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900 text-sm">
                  {activeSavedAddress.recipient_name}
                </span>
                <span className="text-xs text-slate-500">
                  ({activeSavedAddress.phone})
                </span>
                {activeSavedAddress.label && (
                  <span className="text-[11px] font-medium bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                    {activeSavedAddress.label}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {activeSavedAddress.full_address}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {activeSavedAddress.district ? `${activeSavedAddress.district}, ` : ''}
                {activeSavedAddress.city}, {activeSavedAddress.province} {activeSavedAddress.postal_code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSetManualMode(true)}
              className="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-2 ml-4 shrink-0"
            >
              Ubah Manual
            </button>
          </div>
        </div>
      ) : (
        /* Manual Input Form */
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Penerima <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={addressData.recipient_name}
                  onChange={(e) => onChange('recipient_name', e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                    errors.recipient_name
                      ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {errors.recipient_name && (
                <p className="text-[11px] text-red-600 mt-1">{errors.recipient_name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Telepon/WhatsApp <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={addressData.recipient_phone}
                  onChange={(e) => onChange('recipient_phone', e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                    errors.recipient_phone
                      ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {errors.recipient_phone ? (
                <p className="text-[11px] text-red-600 mt-1">{errors.recipient_phone}</p>
              ) : (
                <p className="text-[10px] text-slate-400 mt-1">Format: 08xx atau +628xx</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Alamat Lengkap <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <textarea
                rows={2}
                placeholder="Nama jalan, nomor rumah, RT/RW, patokan lokasi..."
                value={addressData.shipping_address}
                onChange={(e) => onChange('shipping_address', e.target.value)}
                className={`w-full p-3 text-sm rounded-xl border focus:outline-none focus:ring-2 transition resize-none ${
                  errors.shipping_address
                    ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
            </div>
            {errors.shipping_address && (
              <p className="text-[11px] text-red-600 mt-1">{errors.shipping_address}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Provinsi <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Contoh: Jawa Barat"
                  value={addressData.province}
                  onChange={(e) => onChange('province', e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                    errors.province
                      ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {errors.province && (
                <p className="text-[11px] text-red-600 mt-1">{errors.province}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kota / Kabupaten <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Navigation className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Contoh: Bandung"
                  value={addressData.city}
                  onChange={(e) => onChange('city', e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                    errors.city
                      ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {errors.city && (
                <p className="text-[11px] text-red-600 mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kode Pos (5 Digit) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={5}
                placeholder="40135"
                value={addressData.postal_code}
                onChange={(e) => onChange('postal_code', e.target.value.replace(/\D/g, ''))}
                className={`w-full px-3.5 py-2 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                  errors.postal_code
                    ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
                }`}
              />
              {errors.postal_code && (
                <p className="text-[11px] text-red-600 mt-1">{errors.postal_code}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Address Selection Modal */}
      <AddressSelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        addresses={savedAddresses}
        selectedAddressId={selectedSavedAddressId}
        onSelectAddress={(addr) => {
          onSelectSavedAddress(addr);
          onSetManualMode(false);
        }}
        onSelectManualMode={() => onSetManualMode(true)}
      />
    </div>
  );
};

