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
      return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-2xs overflow-hidden">
      {/* Filter & Search Bar */}
      <div className="p-3.5 sm:p-4 border-b border-[#E2E8F0] bg-[#F8FAFC]/60 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari nama produk atau varian..."
            className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:outline-hidden focus:ring-2 focus:ring-[#1677FF]/15"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1 text-xs font-medium text-[#64748B]">
            <button
              type="button"
              onClick={() => onStatusFilterChange('all')}
              className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange('unread')}
              className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                statusFilter === 'unread'
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              Belum Dibaca
            </button>
            <button
              type="button"
              onClick={() => onStatusFilterChange('read')}
              className={`rounded-lg px-3 py-1.5 transition cursor-pointer ${
                statusFilter === 'read'
                  ? 'bg-[#EFF6FF] text-[#1D4ED8] font-semibold'
                  : 'hover:text-[#0F172A]'
              }`}
            >
              Sudah Dibaca
            </button>
          </div>

          {hasUnread && (
            <button
              type="button"
              onClick={onMarkAllRead}
              disabled={markingAll}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {markingAll ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCheck className="w-3.5 h-3.5 text-[#1677FF]" />
              )}
              <span>Tandai Semua Dibaca</span>
            </button>
          )}
        </div>
      </div>

      {/* Alert List Body */}
      {loading ? (
        <div className="py-14 flex flex-col items-center justify-center text-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#1677FF] mb-2" />
          <p className="text-xs text-[#64748B]">Memuat daftar peringatan stok menipis...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="py-14 px-4 text-center max-w-md mx-auto space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[#0F172A]">Stok Produk Aman</h3>
          <p className="text-xs text-[#64748B] leading-relaxed">
            Tidak ada peringatan stok menipis yang cocok dengan filter saat ini.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]">
          {alerts.map((alert) => {
            const isOutOfStock = alert.stock_at_alert === 0;
            const isUpdatingThis = markingId === alert.id;

            return (
              <article
                key={alert.id}
                className={`p-4 sm:p-5 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  alert.is_read
                    ? 'bg-white hover:bg-[#F8FAFC]'
                    : 'bg-[#F8FBFF] hover:bg-[#F0F7FF]/70'
                }`}
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {isOutOfStock ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                        <Flame className="w-3 h-3 text-red-600" />
                        <span>Stok Habis (0 pcs)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        <span>Menipis ({alert.stock_at_alert} pcs)</span>
                      </span>
                    )}

                    {!alert.is_read ? (
                      <span className="rounded-full bg-[#1677FF] px-2 py-0.5 text-[10px] font-bold text-white">
                        Baru
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                        Sudah Ditinjau
                      </span>
                    )}

                    <span className="text-[11px] text-[#94A3B8] inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(alert.created_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-[#0F172A] break-words">
                      {alert.product_name}
                    </h4>
                    <span className="rounded-lg bg-[#EAF4FF] px-2 py-0.5 text-[11px] font-semibold text-[#1677FF]">
                      {alert.size_label}
                    </span>
                  </div>

                  <p className="text-xs text-[#64748B]">
                    Stok tersisa{' '}
                    <span className="font-bold text-red-600">{alert.stock_at_alert} pcs</span>, di
                    bawah batas minimum{' '}
                    <span className="font-semibold text-[#0F172A]">{alert.threshold} pcs</span>.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                  {!alert.is_read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(alert.id)}
                      disabled={isUpdatingThis}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      {isUpdatingThis ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Tandai Dibaca</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenRestockModal(alert)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    <span>Restok</span>
                  </button>

                  <Link
                    href={`/produk/${alert.product_id}`}
                    target="_blank"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#1677FF] transition-colors"
                    title="Lihat Pratinjau Produk"
                    aria-label={`Lihat ${alert.product_name}`}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
