'use client';

import React from 'react';
import type { OrderStatus } from '@/types/orderHistory';
import {
  Layers,
  Clock,
  CreditCard,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export type TabKey = 'semua' | 'belum_bayar' | 'dibayar' | 'dikemas' | 'dikirim' | 'selesai' | 'batal';

interface TabItem {
  key: TabKey;
  label: string;
  statusValue?: OrderStatus;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: TabItem[] = [
  { key: 'semua', label: 'Semua', icon: Layers },
  { key: 'belum_bayar', label: 'Belum Bayar', statusValue: 'belum_bayar', icon: Clock },
  { key: 'dibayar', label: 'Dibayar', statusValue: 'paid', icon: CreditCard },
  { key: 'dikemas', label: 'Dikemas', statusValue: 'dikemas', icon: Package },
  { key: 'dikirim', label: 'Dikirim', statusValue: 'dikirim', icon: Truck },
  { key: 'selesai', label: 'Selesai', statusValue: 'selesai', icon: CheckCircle2 },
  { key: 'batal', label: 'Dibatalkan', statusValue: 'batal', icon: XCircle },
];

interface OrderTabsProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey, statusValue?: OrderStatus) => void;
  disabled?: boolean;
}

export const OrderTabs: React.FC<OrderTabsProps> = ({
  activeTab,
  onTabChange,
  disabled = false,
}) => {
  return (
    <div className="w-full overflow-x-auto scrollbar-none pb-1">
      <div className="flex items-center gap-2 min-w-max p-1 bg-white rounded-2xl border border-[#E2E8F0] shadow-2xs">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              disabled={disabled}
              onClick={() => onTabChange(tab.key, tab.statusValue)}
              className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#1677FF] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#64748B]'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

