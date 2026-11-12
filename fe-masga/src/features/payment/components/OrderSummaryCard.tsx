'use client';

import React from 'react';
import { Package, MapPin, Truck } from 'lucide-react';
import type { OrderDetail } from '@/types/payment';

interface OrderSummaryCardProps {
  order: OrderDetail;
}

function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

const COURIER_DISPLAY: Record<string, string> = {
  jne: 'JNE',
  pos: 'POS Indonesia',
  anteraja: 'Anteraja',
  sicepat: 'SiCepat',
  jnt: 'J&T Express',
};

export const OrderSummaryCard: React.FC<OrderSummaryCardProps> = ({ order }) => {
  const { items, shipment, subtotal, discount_total, shipping_cost, grand_total, order_number } = order;

  const courierName = shipment
    ? (COURIER_DISPLAY[shipment.courier.toLowerCase()] || shipment.courier.toUpperCase())
    : '—';

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-[#1677FF]" />
          <h3 className="text-sm font-bold text-[#0F172A]">Ringkasan Pesanan</h3>
        </div>
        <span className="text-[11px] font-mono font-semibold text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-lg">
          {order_number}
        </span>
      </div>

      {/* Items */}
      <div className="px-5 py-4 space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0F172A] truncate">{item.product_name}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                {item.size_label} &times; {item.quantity}
              </p>
              {item.discount_amount > 0 && (
                <p className="text-[10px] text-emerald-600 font-medium">
                  Diskon: -{formatRupiah(item.discount_amount)}
                </p>
              )}
            </div>
            <span className="text-xs font-bold text-[#0F172A] shrink-0">
              {formatRupiah(item.subtotal)}
            </span>
          </div>
        ))}
      </div>

      {/* Shipment Info */}
      {shipment && (
        <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-2">
          <div className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#64748B] mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-[#0F172A]">{shipment.recipient_name}</p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                {shipment.shipping_address}, {shipment.city}, {shipment.province}{' '}
                {shipment.postal_code}
              </p>
              <p className="text-[11px] text-[#64748B]">{shipment.recipient_phone}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <p className="text-[11px] text-[#64748B]">
              {courierName} — {shipment.service}
            </p>
          </div>
        </div>
      )}

      {/* Price Breakdown */}
      <div className="px-5 py-4 border-t border-[#E2E8F0] space-y-2">
        <div className="flex justify-between text-xs text-[#64748B]">
          <span>Subtotal Produk</span>
          <span>{formatRupiah(subtotal)}</span>
        </div>
        {discount_total > 0 && (
          <div className="flex justify-between text-xs text-emerald-600">
            <span>Potongan Diskon</span>
            <span>-{formatRupiah(discount_total)}</span>
          </div>
        )}
        <div className="flex justify-between text-xs text-[#64748B]">
          <span>Ongkos Kirim</span>
          <span>{formatRupiah(shipping_cost)}</span>
        </div>
        <div className="flex justify-between text-sm font-black text-[#0F172A] pt-2 border-t border-[#E2E8F0]">
          <span>Total Tagihan</span>
          <span className="text-[#1677FF] text-base">{formatRupiah(grand_total)}</span>
        </div>
      </div>
    </div>
  );
};

