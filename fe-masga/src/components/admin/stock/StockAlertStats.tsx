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
  const lowCount = alerts.filter((a) => a.stock_at_alert > 0 && a.stock_at_alert <= a.threshold).length;
  const readCount = alerts.filter((a) => a.is_read).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Belum Dibaca (Perlu Tindakan) */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-2xs space-y-2 hover:shadow-sm transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#64748B]">Perlu Tindakan Restok</span>
          <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-[#0F172A]">{unreadCount}</p>
        <p className="text-[11px] text-amber-600 font-medium">Peringatan aktif belum dibaca</p>
      </div>

      {/* 2. Stok Kritis (0 pcs) */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-2xs space-y-2 hover:shadow-sm transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#64748B]">Stok Habis Total (0)</span>
          <div className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <Flame className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-red-600">{criticalCount}</p>
        <p className="text-[11px] text-red-500 font-medium">Bahan cetak kosong tidak bisa dipesan</p>
      </div>

      {/* 3. Stok Menipis (<= Ambang Batas) */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-2xs space-y-2 hover:shadow-sm transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#64748B]">Di Bawah Ambang Batas</span>
          <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-orange-600">{lowCount}</p>
        <p className="text-[11px] text-orange-500 font-medium">Segera hubungi supplier percetakan</p>
      </div>

      {/* 4. Sudah Ditangani / Dibaca */}
      <div className="bg-white p-5 rounded-3xl border border-[#E2E8F0] shadow-2xs space-y-2 hover:shadow-sm transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#64748B]">Riwayat Tertangani</span>
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-black text-[#0F172A]">{readCount}</p>
        <p className="text-[11px] text-emerald-600 font-medium">
          Dari total {totalAlertsCount} peringatan tercatat
        </p>
      </div>
    </div>
  );
}

