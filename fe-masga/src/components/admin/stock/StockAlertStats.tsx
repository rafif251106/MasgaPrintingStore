'use client';

import React from 'react';
import { AlertTriangle, Bell, CheckCircle2, Flame } from 'lucide-react';
import { StockAlertItem } from '@/types/stockAlert';

interface StockAlertStatsProps {
  alerts: StockAlertItem[];
  totalAlertsCount: number;
}

export default function StockAlertStats({
  alerts,
  totalAlertsCount,
}: StockAlertStatsProps) {
  const unreadCount = alerts.filter((a) => !a.is_read).length;
  const criticalCount = alerts.filter((a) => a.stock_at_alert === 0).length;
  const lowCount = alerts.filter(
    (a) => a.stock_at_alert > 0 && a.stock_at_alert <= a.threshold
  ).length;
  const readCount = alerts.filter((a) => a.is_read).length;

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs text-[#64748B]">Perlu Tindakan</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-[#0F172A]">{unreadCount}</p>
        <p className="text-[10px] sm:text-[11px] text-[#64748B]">Belum dibaca</p>
      </article>

      <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs text-[#64748B]">Stok Habis</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-red-600">{criticalCount}</p>
        <p className="text-[10px] sm:text-[11px] text-[#64748B]">Stok 0 pcs</p>
      </article>

      <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs text-[#64748B]">Stok Menipis</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-orange-600">{lowCount}</p>
        <p className="text-[10px] sm:text-[11px] text-[#64748B]">Di bawah batas min.</p>
      </article>

      <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[11px] sm:text-xs text-[#64748B]">Sudah Ditinjau</span>
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>
        <p className="text-xl sm:text-2xl font-black text-[#0F172A]">{readCount}</p>
        <p className="text-[10px] sm:text-[11px] text-[#64748B]">
          Total {totalAlertsCount} tercatat
        </p>
      </article>
    </section>
  );
}
