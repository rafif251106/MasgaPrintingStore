'use client';

import React from 'react';
import Link from 'next/link';
import { StockAlertItem } from '@/types/stockAlert';
import {
  AlertTriangle,
  Flame,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  PackagePlus,
  CheckCheck,
  Loader2,
} from 'lucide-react';
import Button from '@/components/ui/Button';

interface StockAlertListProps {
  alerts: StockAlertItem[];
  loading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: 'all' | 'unread' | 'read';
  onStatusFilterChange: (status: 'all' | 'unread' | 'read') => void;
  onMarkRead: (id: number) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onOpenRestockModal: (alert: StockAlertItem) => void;
  markingAll: boolean;
  markingId: number | null;
}

export default function StockAlertList({
  alerts,
  loading,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onMarkRead,
  onMarkAllRead,
  onOpenRestockModal,
  markingAll,
  markingId,
}: StockAlertListProps) {
  const hasUnread = alerts.some((a) => !a.is_read);

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden">
      {/* 1. Header Toolbar & Filters */}
      <div className="p-5 sm:p-6 border-b border-[#E2E8F0] bg-white flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama produk stiker..."
            className="w-full pl-10 pr-4 py-2.5 text-xs rounded-full border border-[#E2E8F0] focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15 outline-hidden transition bg-[#F8FAFC]"
          />
        </div>

        {/* Filter Pills & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Tabs */}
          <div className="bg-[#F1F5F9] p-1 rounded-full flex items-center text-xs font-semibold text-[#64748B]">
            <button
              type="button"
              onClick={() => onStatusFilterChange('all')}
              className={`px-3 py-1.5 rounded-full transition ${
                statusFilter === 'all'
                  ? 'bg-white text-[#1677FF] font-bold shadow-2xs'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange('unread')}
              className={`px-3 py-1.5 rounded-full transition ${
                statusFilter === 'unread'
                  ? 'bg-white text-[#1677FF] font-bold shadow-2xs'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              Belum Dibaca
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange('read')}
              className={`px-3 py-1.5 rounded-full transition ${
                statusFilter === 'read'
                  ? 'bg-white text-[#1677FF] font-bold shadow-2xs'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              Sudah Dibaca
            </button>
          </div>

          {/* Mark All Read Action */}
          {hasUnread && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onMarkAllRead}
              disabled={markingAll}
              leftIcon={
                markingAll ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="w-3.5 h-3.5 text-[#1677FF]" />
                )
              }
              className="rounded-full text-xs font-bold text-[#1677FF] hover:bg-[#EAF4FF] border-[#C5E8FF]"
            >
              Tandai Semua Selesai
            </Button>
          )}
        </div>
      </div>

      {/* 2. Alert List Body */}
      {loading ? (
        <div className="p-12 text-center flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-3" />
          <p className="text-xs font-semibold text-[#64748B]">
            Memuat daftar peringatan stok menipis...
          </p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="p-12 text-center max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A]">
            Stok Bahan Cetak Aman
          </h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Tidak ada produk yang berada di bawah ambang batas stok saat ini. Sistem akan otomatis memunculkan peringatan ketika pesanan masuk mengurangi stok bahan hingga batas minimum.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]">
          {alerts.map((alert) => {
            const isOutOfStock = alert.stock_at_alert === 0;
            const isUpdatingThis = markingId === alert.id;

            return (
              <div
                key={alert.id}
                className={`p-5 sm:p-6 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  alert.is_read ? 'bg-white hover:bg-slate-50/50' : 'bg-[#FFFDF5] hover:bg-[#FFF9E6]/60'
                }`}
              >
                {/* Left: Product Info & Badges */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Severity Badge */}
                    {isOutOfStock ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-red-100 text-red-700 border border-red-200">
                        <Flame className="w-3.5 h-3.5 text-red-600 animate-pulse" />
                        STOK HABIS (0 pcs)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        SEGERA RESTOK ({alert.stock_at_alert} pcs)
                      </span>
                    )}

                    {/* Read Status */}
                    {!alert.is_read ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1677FF] text-white">
                        Baru
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                        Sudah Ditinjau
                      </span>
                    )}

                    {/* Timestamp */}
                    <span className="text-[11px] text-[#94A3B8] flex items-center gap-1 ml-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(alert.created_at)}
                    </span>
                  </div>

                  {/* Title & Size Variant */}
                  <div className="flex items-baseline gap-2">
                    <h4 className="text-sm sm:text-base font-bold text-[#0F172A]">
                      {alert.product_name}
                    </h4>
                    <span className="text-xs font-semibold text-[#1677FF] bg-[#EAF4FF] px-2.5 py-0.5 rounded-md">
                      {alert.size_label}
                    </span>
                  </div>

                  {/* Description / Context */}
                  <p className="text-xs text-[#64748B]">
                    Stok varian tersisa <span className="font-bold text-red-600">{alert.stock_at_alert} lembar</span>, berada di bawah ambang batas minimum toko (<span className="font-semibold text-[#0F172A]">{alert.threshold} lembar</span>).
                  </p>
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-2.5 shrink-0 self-end lg:self-center">
                  {/* Mark as read button */}
                  {!alert.is_read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(alert.id)}
                      disabled={isUpdatingThis}
                      className="px-3.5 py-2 text-xs font-semibold text-[#64748B] hover:text-[#0F172A] bg-slate-100 hover:bg-slate-200 rounded-full transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {isUpdatingThis ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Tandai Dibaca</span>
                    </button>
                  )}

                  {/* Quick Restock Action Button */}
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => onOpenRestockModal(alert)}
                    leftIcon={<PackagePlus className="w-3.5 h-3.5" />}
                    className="rounded-full text-xs font-bold bg-[#1677FF] hover:bg-[#0F6AF0] text-white shadow-sm shadow-[#1677FF]/20"
                  >
                    Restok Sekarang
                  </Button>

                  {/* Link to product detail in public or manage page */}
                  <Link
                    href={`/produk/${alert.product_id}`}
                    target="_blank"
                    className="p-2 text-[#94A3B8] hover:text-[#1677FF] hover:bg-[#EAF4FF] rounded-full transition"
                    title="Lihat Pratinjau Produk"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

