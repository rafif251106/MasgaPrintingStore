'use client';

import React from 'react';
import {
  Truck,
  Clock,
  AlertCircle,
  CheckCircle2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import type { ShippingCourier, CourierOption, ShippingCalculationResult } from '@/types/checkout';

export const AVAILABLE_COURIERS: CourierOption[] = [
  {
    code: 'jne',
    name: 'JNE Express',
    logoText: 'JNE',
    badgeColor: 'bg-red-50 text-red-700 border-red-200',
    services: [
      { service: 'REG', description: 'Layanan Reguler (2-3 hari kerja)' },
      { service: 'YES', description: 'Yakin Esok Sampai (1 hari kerja)' },
      { service: 'OKE', description: 'Ongkos Kirim Ekonomis (3-5 hari kerja)' },
    ],
  },
  {
    code: 'jnt',
    name: 'J&T Express',
    logoText: 'J&T',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    services: [
      { service: 'EZ', description: 'Reguler Cepat (1-2 hari kerja)' },
      { service: 'ECO', description: 'Ekonomis Hemat (3-4 hari kerja)' },
    ],
  },
  {
    code: 'sicepat',
    name: 'SiCepat Ekspres',
    logoText: 'SiCepat',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    services: [
      { service: 'SIUNT', description: 'SiUntung Reguler (1-2 hari kerja)' },
      { service: 'BEST', description: 'Besok Sampai Tujuan (1 hari)' },
      { service: 'GOKIL', description: 'Kargo Kilat >5kg' },
    ],
  },
  {
    code: 'anteraja',
    name: 'Anteraja',
    logoText: 'Anteraja',
    badgeColor: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    services: [
      { service: 'Regular', description: 'Layanan Standar Terpercaya (1-2 hari)' },
      { service: 'Next Day', description: 'Tiba Keesokan Harinya (1 hari)' },
    ],
  },
  {
    code: 'pos',
    name: 'POS Indonesia',
    logoText: 'POS',
    badgeColor: 'bg-orange-50 text-orange-700 border-orange-200',
    services: [
      { service: 'Pos Reguler', description: 'Jangkauan Luas Seluruh Nusantara' },
      { service: 'Pos Nextday', description: 'Prioritas Cepat Esok Tiba' },
    ],
  },
];

interface ShippingSectionProps {
  selectedCourier: ShippingCourier;
  selectedService: string;
  onSelectCourier: (courier: ShippingCourier) => void;
  onSelectService: (service: string) => void;
  weightGram: number;
  destinationCity: string;
  calculationResult: ShippingCalculationResult | null;
  isCalculating: boolean;
  error?: string | null;
}

export const ShippingSection: React.FC<ShippingSectionProps> = ({
  selectedCourier,
  selectedService,
  onSelectCourier,
  onSelectService,
  weightGram,
  destinationCity,
  calculationResult,
  isCalculating,
  error,
}) => {
  const currentCourierData = AVAILABLE_COURIERS.find((c) => c.code === selectedCourier) || AVAILABLE_COURIERS[0];
  const isSameCity = destinationCity.trim().toLowerCase() === 'bandung';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Opsi & Ongkos Kirim</h2>
            <p className="text-xs text-slate-500">
              Dikirim dari Workshop Masga: <span className="font-semibold text-slate-700">Bandung (40135)</span>
            </p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs text-slate-500 block">Total Bobot Paket</span>
          <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md">
            {weightGram >= 1000 ? `${(weightGram / 1000).toFixed(2)} kg` : `${weightGram} gram`}
          </span>
        </div>
      </div>

      {/* Same City Discount Badge */}
      {isSameCity && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center gap-2.5 text-emerald-800">
          <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
          <p className="text-xs">
            <span className="font-bold">Promo Pengiriman Sesama Bandung!</span> Anda mendapatkan potongan khusus ongkir hemat 20% langsung dari workshop.
          </p>
        </div>
      )}

      {/* Holiday Warning Notice */}
      {calculationResult?.is_holiday && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-amber-800">
          <Calendar className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-bold block">Pemberitahuan Hari Libur Toko</span>
            <p className="text-xs mt-0.5">
              {calculationResult.holiday_message || 'Saat ini workshop percetakan sedang libur operasional. Estimasi pengiriman disesuaikan (+2 hari).'}
            </p>
          </div>
        </div>
      )}

      {/* Courier Selector Tabs */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Pilih Ekspedisi Pengiriman
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {AVAILABLE_COURIERS.map((courier) => {
              const isSelected = selectedCourier === courier.code;
              return (
                <button
                  key={courier.code}
                  type="button"
                  onClick={() => {
                    onSelectCourier(courier.code);
                    if (courier.services[0]) {
                      onSelectService(courier.services[0].service);
                    }
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded border ${courier.badgeColor}`}>
                    {courier.logoText}
                  </span>
                  <span className={`text-[11px] font-medium ${isSelected ? 'text-indigo-900 font-bold' : 'text-slate-600'}`}>
                    {courier.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Service Options */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Pilih Layanan Kurir ({currentCourierData.name})
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {currentCourierData.services.map((svc) => {
              const isSelected = selectedService === svc.service;
              return (
                <div
                  key={svc.service}
                  onClick={() => onSelectService(svc.service)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{svc.service}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                    {svc.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calculation Result Feedback */}
        <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50/60 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs text-slate-500 block">Kalkulasi Ongkos Kirim Otomatis</span>
              {destinationCity ? (
                <p className="text-xs text-slate-700 mt-0.5">
                  Tujuan: <span className="font-semibold">{destinationCity}</span> ({currentCourierData.name} - {selectedService})
                </p>
              ) : (
                <p className="text-xs text-amber-600 mt-0.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Silakan lengkapi alamat tujuan untuk tarif akurat.
                </p>
              )}
            </div>

            <div className="text-left sm:text-right">
              {isCalculating ? (
                <div className="inline-flex items-center gap-2 text-xs text-indigo-600 font-semibold animate-pulse">
                  <Clock className="w-4 h-4 animate-spin" /> Menghitung tarif...
                </div>
              ) : calculationResult ? (
                <div>
                  <span className="text-lg font-black text-slate-900 block">
                    Rp {calculationResult.estimated_cost.toLocaleString('id-ID')}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center sm:justify-end gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    Estimasi tiba: {calculationResult.estimated_days} hari kerja
                  </span>
                </div>
              ) : error ? (
                <span className="text-xs text-red-500">{error}</span>
              ) : (
                <span className="text-xs text-slate-400">Menunggu alamat tujuan...</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

