'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Clock,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  MapPin,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import type { OrderHistoryOrder, OrderStatus } from '@/types/orderHistory';

interface OrderCardProps {
  order: OrderHistoryOrder;
  onOpenCancelModal: (order: OrderHistoryOrder) => void;
}

export const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeBg: string;
    badgeText: string;
    badgeBorder: string;
  }
> = {
  belum_bayar: {
    label: 'Belum Bayar',
    icon: Clock,
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeBorder: 'border-amber-200',
  },
  menunggu_verifikasi: {
    label: 'Menunggu Verifikasi',
    icon: Clock,
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeBorder: 'border-amber-200',
  },
  paid: {
    label: 'Dibayar',
    icon: Package,
    badgeBg: 'bg-blue-50',
    badgeText: 'text-[#1677FF]',
    badgeBorder: 'border-blue-200',
  },
  dikemas: {
    label: 'Dikemas',
    icon: Package,
    badgeBg: 'bg-blue-50',
    badgeText: 'text-[#1677FF]',
    badgeBorder: 'border-blue-200',
  },
  dikirim: {
    label: 'Sedang Dikirim',
    icon: Truck,
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-700',
    badgeBorder: 'border-purple-200',
  },
  selesai: {
    label: 'Selesai',
    icon: CheckCircle2,
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    badgeBorder: 'border-emerald-200',
  },
  batal: {
    label: 'Dibatalkan',
    icon: XCircle,
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-600',
    badgeBorder: 'border-slate-300',
  },
  dibatalkan: {
    label: 'Dibatalkan',
    icon: XCircle,
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-600',
    badgeBorder: 'border-slate-300',
  },
};

function formatCurrency(amount: number | string): string {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

function formatDateIndo(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export const OrderCard: React.FC<OrderCardProps> = ({ order, onOpenCancelModal }) => {
  const [copiedOrderNumber, setCopiedOrderNumber] = useState(false);
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [showLogs, setShowLogs] = useState(false);

  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.belum_bayar;
  const StatusIcon = statusConfig.icon;
  const canCancel = order.status === 'belum_bayar';
  const isUnpaid = order.status === 'belum_bayar' || order.status === 'menunggu_verifikasi';

  const logs = order.statusLogs || order.status_logs || [];

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.order_number);
    setCopiedOrderNumber(true);
    setTimeout(() => setCopiedOrderNumber(false), 2000);
  };

  const handleCopyTracking = (tracking: string) => {
    navigator.clipboard.writeText(tracking);
    setCopiedTracking(true);
    setTimeout(() => setCopiedTracking(false), 2000);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs overflow-hidden transition-all duration-200 hover:shadow-md hover:border-[#CBD5E1]">
      {/* 1. Header Kartu */}
      <div className="px-5 sm:px-6 py-4 bg-[#F8FAFC]/80 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/pesanan/${order.id}`}
              className="text-xs font-mono font-bold text-[#0F172A] bg-white px-2.5 py-1 rounded-lg border border-[#E2E8F0] hover:border-[#1677FF] hover:text-[#1677FF] transition-colors"
              title="Buka detail pesanan"
            >
              {order.order_number}
            </Link>
            <button
              type="button"
              onClick={handleCopyOrderNumber}
              className="p-1 rounded-md text-[#94A3B8] hover:text-[#0F172A] hover:bg-white transition-colors"
              title="Salin nomor pesanan"
              aria-label="Salin nomor pesanan"
            >
              {copiedOrderNumber ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <span className="text-[11px] text-[#64748B]">
            {formatDateIndo(order.created_at)}
          </span>
        </div>

        {/* Badge Status */}
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusConfig.badgeBg} ${statusConfig.badgeText} ${statusConfig.badgeBorder}`}
        >
          <StatusIcon className="w-3.5 h-3.5" />
          <span>{statusConfig.label}</span>
        </div>
      </div>

      {/* 2. Items Review */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="divide-y divide-[#F1F5F9]">
          {order.items && order.items.length > 0 ? (
            order.items.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center shrink-0 border border-[#C5E8FF]">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#0F172A] truncate">
                      {item.product_name}
                    </h4>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Ukuran: <span className="font-semibold text-[#0F172A]">{item.size_label}</span> &bull; Qty: {item.quantity} pcs
                      {item.design_type && (
                        <span className="ml-2 inline-block px-1.5 py-0.2 rounded-md bg-[#F1F5F9] text-[10px] text-[#475569] font-medium uppercase">
                          {item.design_type}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
                    {formatCurrency(item.subtotal)}
                  </span>
                  <p className="text-[10px] text-[#94A3B8]">
                    @{formatCurrency(item.unit_price)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-[#64748B] italic">Tidak ada rincian item pada pesanan ini.</p>
          )}
        </div>

        {/* 3. Ringkasan Pengiriman & Resi */}
        {order.shipment && (
          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#64748B]">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
              <span>
                Kirim ke <strong className="text-[#0F172A]">{order.shipment.recipient_name}</strong> ({order.shipment.city}) via{' '}
                <strong className="text-[#0F172A] uppercase">{order.shipment.courier}</strong> ({order.shipment.service})
              </span>
            </div>

            {order.shipment.tracking_number && (
              <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-[#E2E8F0]">
                <Truck className="w-3.5 h-3.5 text-purple-600" />
                <span className="text-[11px] font-mono font-bold text-[#0F172A]">
                  Resi: {order.shipment.tracking_number}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyTracking(order.shipment?.tracking_number || '')}
                  className="p-0.5 text-[#94A3B8] hover:text-[#0F172A] transition-colors"
                  title="Salin nomor resi"
                >
                  {copiedTracking ? (
                    <Check className="w-3 h-3 text-emerald-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            )}
            {!order.shipment.tracking_number && (
              <span className="text-[11px] text-amber-700">Resi akan tampil setelah pesanan dikirim.</span>
            )}
          </div>
        )}

        {/* Catatan Pesanan (jika ada) */}
        {order.note && (
          <div className="px-3.5 py-2 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2">
            <span className="font-bold shrink-0">Catatan:</span>
            <span className="italic">{order.note}</span>
          </div>
        )}

        {/* 4. Timeline Status Accordion */}
        {logs.length > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowLogs(!showLogs)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#1677FF] hover:text-[#0F6AF0] transition-colors cursor-pointer"
            >
              <span>{showLogs ? 'Sembunyikan Riwayat Status' : 'Lihat Riwayat Perjalanan Pesanan'}</span>
              {showLogs ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showLogs && (
              <div className="mt-3 p-3.5 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] space-y-2.5 animate-fadeIn">
                {logs.map((log, idx) => (
                  <div key={log.id || idx} className="flex items-start gap-2.5 text-xs">
                    <div className="w-2 h-2 rounded-full bg-[#1677FF] mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0F172A] capitalize">
                          {STATUS_CONFIG[log.new_status]?.label || log.new_status}
                        </span>
                        {log.created_at && (
                          <span className="text-[10px] text-[#94A3B8]">
                            {formatDateIndo(log.created_at)}
                          </span>
                        )}
                      </div>
                      {log.note && (
                        <p className="text-[11px] text-[#64748B] mt-0.5">{log.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 5. Footer Kartu: Grand Total & Aksi */}
      <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] text-[#64748B] block">Total Belanja:</span>
          <span className="text-base sm:text-lg font-black text-[#1677FF]">
            {formatCurrency(order.grand_total)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/pesanan/${order.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] text-xs font-bold transition-colors cursor-pointer"
          >
            <span>Lihat Detail</span>
          </Link>
          {isUnpaid ? (
            <>
              {canCancel && (
                <button
                  type="button"
                  onClick={() => onOpenCancelModal(order)}
                  className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 active:bg-red-100 text-xs font-bold transition-colors cursor-pointer"
                >
                  Batalkan Pesanan
                </button>
              )}
              <Link
                href={`/pembayaran/${order.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white text-xs font-bold transition-all shadow-xs"
              >
                <span>Bayar Sekarang</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </>
          ) : (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] text-xs font-bold transition-colors"
            >
              <span>Pesan Lagi</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};
