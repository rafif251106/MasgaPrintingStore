'use client';

import React from 'react';
import { MapPin, Phone, User, Building, Navigation } from 'lucide-react';
import type { CustomerAddress } from '@/features/account/types/account';
import { AddressSelectionModal } from './AddressSelectionModal';
import { indonesiaRegionService, type RegionOption } from '../services/indonesiaRegionService';

export interface AddressFormData {
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  district: string;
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
  const [provinces, setProvinces] = React.useState<RegionOption[]>([]);
  const [regencies, setRegencies] = React.useState<RegionOption[]>([]);
  const [districts, setDistricts] = React.useState<RegionOption[]>([]);
  const [postalCodes, setPostalCodes] = React.useState<string[]>([]);
  const [selectedProvinceId, setSelectedProvinceId] = React.useState('');
  const [selectedRegencyId, setSelectedRegencyId] = React.useState('');
  const [selectedDistrictId, setSelectedDistrictId] = React.useState('');
  const [loadingRegions, setLoadingRegions] = React.useState(false);
  const [regionError, setRegionError] = React.useState<string | null>(null);

  const activeSavedAddress = savedAddresses.find((a) => a.id === selectedSavedAddressId);

  const normalizeRegionName = (name: string) => name.toLocaleLowerCase('id-ID')
    .replace(/^(kabupaten administrasi|kabupaten|kota administrasi|kota)\s+/i, '')
    .trim();

  React.useEffect(() => {
    let active = true;
    setLoadingRegions(true);
    indonesiaRegionService.getProvinces()
      .then((items) => { if (active) setProvinces(items); })
      .catch(() => { if (active) setRegionError('Data provinsi gagal dimuat. Periksa koneksi lalu muat ulang halaman.'); })
      .finally(() => { if (active) setLoadingRegions(false); });
    return () => { active = false; };
  }, []);

  React.useEffect(() => {
    if (!provinces.length) return;
    const province = provinces.find((item) => normalizeRegionName(item.name) === normalizeRegionName(addressData.province));
    setSelectedProvinceId(province?.id ?? (addressData.province ? 'saved' : ''));
  }, [provinces, addressData.province]);

  React.useEffect(() => {
    if (!selectedProvinceId || selectedProvinceId === 'saved') {
      setRegencies([]);
      setSelectedRegencyId(addressData.city ? 'saved' : '');
      return;
    }
    let active = true;
    setLoadingRegions(true);
    indonesiaRegionService.getRegencies(selectedProvinceId)
      .then((items) => {
        if (!active) return;
        setRegencies(items);
        const selected = items.find((item) => normalizeRegionName(item.name) === normalizeRegionName(addressData.city));
        setSelectedRegencyId(selected?.id ?? (addressData.city ? 'saved' : ''));
      })
      .catch(() => { if (active) setRegionError('Data kota/kabupaten gagal dimuat.'); })
      .finally(() => { if (active) setLoadingRegions(false); });
    return () => { active = false; };
  }, [selectedProvinceId, addressData.city]);

  React.useEffect(() => {
    if (!selectedRegencyId || selectedRegencyId === 'saved') {
      setDistricts([]);
      setSelectedDistrictId(addressData.district ? 'saved' : '');
      return;
    }
    let active = true;
    setLoadingRegions(true);
    indonesiaRegionService.getDistricts(selectedRegencyId)
      .then((items) => {
        if (!active) return;
        setDistricts(items);
        const selected = items.find((item) => item.name.toLocaleLowerCase('id-ID') === addressData.district.toLocaleLowerCase('id-ID'));
        setSelectedDistrictId(selected?.id ?? (addressData.district ? 'saved' : ''));
      })
      .catch(() => { if (active) setRegionError('Data kecamatan gagal dimuat.'); })
      .finally(() => { if (active) setLoadingRegions(false); });
    return () => { active = false; };
  }, [selectedRegencyId, addressData.district]);

  React.useEffect(() => {
    if (!selectedDistrictId || selectedDistrictId === 'saved') {
      setPostalCodes(addressData.postal_code ? [addressData.postal_code] : []);
      return;
    }
    let active = true;
    setLoadingRegions(true);
    indonesiaRegionService.getPostalCodes(selectedDistrictId)
      .then((codes) => {
        if (!active) return;
        setPostalCodes(addressData.postal_code && !codes.includes(addressData.postal_code)
          ? [...codes, addressData.postal_code].sort()
          : codes);
      })
      .catch(() => { if (active) setRegionError('Data kode pos gagal dimuat.'); })
      .finally(() => { if (active) setLoadingRegions(false); });
    return () => { active = false; };
  }, [selectedDistrictId, addressData.postal_code]);

  const selectClass = (hasError: boolean, hasIcon = false) =>
    `w-full ${hasIcon ? 'pl-9' : 'pl-3.5'} pr-3.5 py-2 text-sm rounded-xl border bg-white focus:outline-none focus:ring-2 transition ${
      hasError
        ? 'border-red-300 focus:ring-red-200 bg-red-50/20'
        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
    }`;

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
                rows={3}
                maxLength={500}
                placeholder="Contoh: Jl. Merdeka No. 10, RT 02/RW 05, Kelurahan Sukamaju, rumah pagar putih di samping minimarket."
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
            {!errors.shipping_address && (
              <div className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-3 text-[11px] text-slate-600">
                <p className="font-semibold text-indigo-900">Biar kurir mudah menemukan alamatmu</p>
                <p className="mt-1 leading-relaxed">
                  Tulis nama jalan, nomor rumah, RT/RW, blok atau lantai, lalu tambahkan patokan terdekat.
                  Hindari hanya menulis nama perumahan atau nama gedung.
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Provinsi <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={selectedProvinceId}
                  onChange={(event) => {
                    const province = provinces.find((item) => item.id === event.target.value);
                    setSelectedProvinceId(event.target.value);
                    setSelectedRegencyId('');
                    setSelectedDistrictId('');
                    setPostalCodes([]);
                    setRegionError(null);
                    onChange('province', province?.name ?? '');
                    onChange('city', '');
                    onChange('district', '');
                    onChange('postal_code', '');
                  }}
                  className={selectClass(!!errors.province, true)}
                  disabled={loadingRegions && provinces.length === 0}
                >
                  <option value="">Pilih provinsi</option>
                  {selectedProvinceId === 'saved' && <option value="saved">{addressData.province}</option>}
                  {provinces.map((province) => <option key={province.id} value={province.id}>{province.name}</option>)}
                </select>
              </div>
              {errors.province && <p className="text-[11px] text-red-600 mt-1">{errors.province}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kota / Kabupaten <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Navigation className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  value={selectedRegencyId}
                  onChange={(event) => {
                    const regency = regencies.find((item) => item.id === event.target.value);
                    setSelectedRegencyId(event.target.value);
                    setSelectedDistrictId('');
                    setPostalCodes([]);
                    setRegionError(null);
                    onChange('city', regency?.name ?? '');
                    onChange('district', '');
                    onChange('postal_code', '');
                  }}
                  className={selectClass(!!errors.city, true)}
                  disabled={!selectedProvinceId || selectedProvinceId === 'saved' || loadingRegions}
                >
                  <option value="">{selectedProvinceId ? 'Pilih kota/kabupaten' : 'Pilih provinsi dahulu'}</option>
                  {selectedRegencyId === 'saved' && <option value="saved">{addressData.city}</option>}
                  {regencies.map((regency) => <option key={regency.id} value={regency.id}>{regency.name}</option>)}
                </select>
              </div>
              {errors.city && <p className="text-[11px] text-red-600 mt-1">{errors.city}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kecamatan <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedDistrictId}
                onChange={(event) => {
                  const district = districts.find((item) => item.id === event.target.value);
                  setSelectedDistrictId(event.target.value);
                  setPostalCodes([]);
                  setRegionError(null);
                  onChange('district', district?.name ?? '');
                  onChange('postal_code', '');
                }}
                className={selectClass(false)}
                disabled={!selectedRegencyId || selectedRegencyId === 'saved' || loadingRegions}
              >
                <option value="">{selectedRegencyId ? 'Pilih kecamatan' : 'Pilih kota/kabupaten dahulu'}</option>
                {selectedDistrictId === 'saved' && <option value="saved">{addressData.district}</option>}
                {districts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kode Pos (5 Digit) <span className="text-red-500">*</span>
              </label>
              <select
                value={addressData.postal_code}
                onChange={(event) => onChange('postal_code', event.target.value)}
                className={selectClass(!!errors.postal_code)}
                disabled={!selectedDistrictId || selectedDistrictId === 'saved' || loadingRegions}
              >
                <option value="">{selectedDistrictId ? 'Pilih kode pos' : 'Pilih kecamatan dahulu'}</option>
                {postalCodes.map((postalCode) => <option key={postalCode} value={postalCode}>{postalCode}</option>)}
              </select>
              {errors.postal_code && <p className="text-[11px] text-red-600 mt-1">{errors.postal_code}</p>}
            </div>
          </div>
          {regionError && <p className="text-[11px] text-amber-700">{regionError}</p>}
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

