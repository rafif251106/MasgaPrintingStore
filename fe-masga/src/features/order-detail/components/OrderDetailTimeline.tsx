'use client';

import React, { useState } from 'react';
import { History, ChevronDown, ChevronUp } from 'lucide-react';
import type { OrderStatusLog } from '@/types/orderHistory';
import { STATUS_CONFIG } from './OrderDetailHeader';

interface OrderDetailTimelineProps {
  logs: OrderStatusLog[];
}

function formatDateIndo(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export const OrderDetailTimeline: React.FC<OrderDetailTimelineProps> = ({ logs }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (!logs || logs.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center shrink-0">
            <History className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
              Riwayat Perjalanan Pesanan
            </h3>
            <p className="text-xs text-[#64748B]">
              Log transparansi setiap pembaruan status pengerjaan cetak.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          aria-label={isOpen ? 'Tutup riwayat' : 'Buka riwayat'}
        >
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-4 pt-1 animate-fadeIn">
          {logs.map((log, idx) => {
            const isFirst = idx === 0;
            const statusLabel = STATUS_CONFIG[log.new_status]?.label || log.new_status;
            const actorLabel =
              log.changed_by_type === 'pembeli'
                ? 'Pelanggan'
                : log.changed_by_type === 'penjual'
                ? 'Percetakan Masga'
                : 'Sistem Otomatis';

            return (
              <div key={log.id || idx} className="flex items-start gap-3 text-xs relative">
                {/* Garis vertikal antar item */}
                {idx < logs.length - 1 && (
                  <div
                    className="absolute top-5 left-2 w-0.5 bottom-0 -mb-4 bg-[#E2E8F0]"
                    aria-hidden="true"
                  />
                )}

                {/* Titik indikator */}
                <div
                  className={`w-4 h-4 rounded-full mt-0.5 flex items-center justify-center shrink-0 z-10 ${
                    isFirst
                      ? 'bg-[#1677FF] ring-4 ring-[#1677FF]/20'
                      : 'bg-[#CBD5E1]'
                  }`}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>

                {/* Konten Log */}
                <div className="flex-1 min-w-0 bg-[#F8FAFC] p-3 rounded-2xl border border-[#E2E8F0] space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#0F172A] text-xs">
                      {statusLabel}
                    </span>
                    {log.created_at && (
                      <span className="text-[10px] text-[#94A3B8]">
                        {formatDateIndo(log.created_at)}
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-[#64748B]">
                    Diperbarui oleh: <strong className="text-[#334155]">{actorLabel}</strong>
                  </p>

                  {log.note && (
                    <p className="text-[11px] text-[#0F172A] bg-white p-2 rounded-xl border border-[#E2E8F0] italic">
                      &ldquo;{log.note}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
