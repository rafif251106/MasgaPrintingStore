'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Copy,
  Check,
  Printer,
  Clock,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  ShieldAlert,
} from 'lucide-react';
import type { OrderHistoryOrder, OrderStatus } from '@/types/orderHistory';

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
    icon: ShieldAlert,
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeBorder: 'border-amber-200',
  },
  paid: {
    label: 'Sudah dibayar',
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

function formatDateIndo(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(date);
}

interface OrderDetailHeaderProps {
  order: OrderHistoryOrder;
}

export const OrderDetailHeader: React.FC<OrderDetailHeaderProps> = ({ order }) => {
  const [copied, setCopied] = useState(false);

  const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.belum_bayar;
  const StatusIcon = statusConfig.icon;

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.order_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Tombol Kembali & Aksi Cetak */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/pesanan"
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#64748B] hover:text-[#1677FF] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Riwayat Pesanan</span>
        </Link>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] shadow-2xs transition-colors cursor-pointer"
          title="Cetak Bukti Pemesanan"
        >
          <Printer className="w-3.5 h-3.5 text-[#64748B]" />
          <span className="hidden sm:inline">Cetak Invoice</span>
        </button>
      </div>

      {/* Header Utama Informasi Pesanan */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#1677FF]">
              Detail Pesanan
            </span>
            <span className="text-[#CBD5E1]">&bull;</span>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-base sm:text-lg font-extrabold text-[#0F172A]">
                {order.order_number}
              </span>
              <button
                type="button"
                onClick={handleCopyOrderNumber}
                className="p-1 rounded-md text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
                title="Salin nomor pesanan"
                aria-label="Salin nomor pesanan"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
            Dipesan pada <strong className="text-[#0F172A]">{formatDateIndo(order.created_at)}</strong>
          </p>
        </div>

        {/* Badge Status Besar */}
        <div
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold border self-start md:self-auto ${statusConfig.badgeBg} ${statusConfig.badgeText} ${statusConfig.badgeBorder}`}
        >
          <StatusIcon className="w-4 h-4" />
          <span>{statusConfig.label}</span>
        </div>
      </div>
    </div>
  );
};
