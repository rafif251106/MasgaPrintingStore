'use client';

import React, { useState } from 'react';
import { Truck, MapPin, Copy, Check, User, Phone, PackageCheck } from 'lucide-react';
import type { OrderHistoryShipment } from '@/types/orderHistory';

interface OrderDetailShippingProps {
  shipment?: OrderHistoryShipment | null;
  shippedAt?: string | null;
  completedAt?: string | null;
}

function formatDateIndo(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export const OrderDetailShipping: React.FC<OrderDetailShippingProps> = ({
  shipment,
  shippedAt,
  completedAt,
}) => {
  const [copiedTracking, setCopiedTracking] = useState(false);

  if (!shipment) {
    return (
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs">
        <h3 className="text-sm sm:text-base font-bold text-[#0F172A] mb-2">
          Informasi Pengiriman
        </h3>
        <p className="text-xs text-[#64748B] italic">
          Data pengiriman belum tersedia untuk pesanan ini.
        </p>
      </div>
    );
  }

  const handleCopyTracking = () => {
    if (!shipment.tracking_number) return;
    navigator.clipboard.writeText(shipment.tracking_number);
    setCopiedTracking(true);
    setTimeout(() => setCopiedTracking(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
            Informasi Pengiriman & Ekspedisi
          </h3>
        </div>

        <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-xl border border-purple-200">
          {shipment.courier} ({shipment.service})
        </span>
      </div>

      {/* Nomor Resi */}
      {shipment.tracking_number ? (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50/70 to-blue-50/70 border border-purple-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-purple-600 shrink-0" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                Nomor Resi Pengiriman
              </span>
              <span className="font-mono text-sm sm:text-base font-black text-[#0F172A]">
                {shipment.tracking_number}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyTracking}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] shadow-2xs transition-colors cursor-pointer"
          >
            {copiedTracking ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Salin Resi</span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B] flex items-center gap-2">
          <Truck className="w-4 h-4 text-[#94A3B8]" />
          <span>Nomor resi akan tampil setelah penjual menandai pesanan Dikirim dan memasukkan nomor resi.</span>
        </div>
      )}

      {/* Detail Penerima & Alamat */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        {/* Penerima */}
        <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
            Penerima Paket
          </span>
          <p className="font-bold text-[#0F172A] flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#1677FF]" />
            <span>{shipment.recipient_name}</span>
          </p>
          <p className="text-[#64748B] flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span>{shipment.recipient_phone}</span>
          </p>
        </div>

        {/* Alamat Lengkap */}
        <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] block">
            Alamat Pengiriman
          </span>
          <div className="flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#1677FF] shrink-0 mt-0.5" />
            <p className="text-[#334155] leading-relaxed">
              {shipment.shipping_address}, {shipment.city}, {shipment.province} {shipment.postal_code}
            </p>
          </div>
        </div>
      </div>

      {/* Log Tanggal Pengiriman / Penyelesaian */}
      {(shippedAt || completedAt) && (
        <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#64748B]">
          {shippedAt && (
            <span>
              Dikirim pada: <strong className="text-[#0F172A]">{formatDateIndo(shippedAt)}</strong>
            </span>
          )}
          {completedAt && (
            <span>
              Selesai pada: <strong className="text-emerald-700">{formatDateIndo(completedAt)}</strong>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
