'use client';

import React, { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Layers,
  LoaderCircle,
  MapPin,
  Package,
  PackageCheck,
  Search,
  ShieldAlert,
  Sparkles,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { orderHistoryService } from '@/services/orderHistoryService';
import { resolveApiAssetUrl } from '@/services/apiClient';
import type { OrderHistoryOrder, OrderHistoryPage, OrderStatus } from '@/types/orderHistory';

export type AdminTabKey =
  | 'semua'
  | 'belum_bayar'
  | 'menunggu_verifikasi'
  | 'paid'
  | 'dikemas'
  | 'dikirim'
  | 'selesai'
  | 'batal';

interface AdminTabItem {
  key: AdminTabKey;
  label: string;
  countKey: string;
  statusValue?: OrderStatus;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_TABS: AdminTabItem[] = [
  { key: 'semua', label: 'Semua', countKey: 'semua', icon: Layers },
  { key: 'belum_bayar', label: 'Belum Bayar', countKey: 'belum_bayar', statusValue: 'belum_bayar', icon: Clock },
  { key: 'menunggu_verifikasi', label: 'Verifikasi', countKey: 'menunggu_verifikasi', statusValue: 'menunggu_verifikasi', icon: ShieldAlert },
  { key: 'paid', label: 'Perlu Diproses', countKey: 'paid', statusValue: 'paid', icon: CreditCard },
  { key: 'dikemas', label: 'Dikemas', countKey: 'dikemas', statusValue: 'dikemas', icon: Package },
  { key: 'dikirim', label: 'Dikirim', countKey: 'dikirim', statusValue: 'dikirim', icon: Truck },
  { key: 'selesai', label: 'Selesai', countKey: 'selesai', statusValue: 'selesai', icon: CheckCircle2 },
  { key: 'batal', label: 'Dibatalkan', countKey: 'batal', statusValue: 'batal', icon: XCircle },
];

const STATUS_CONFIG: Record<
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
    label: 'Dibayar',
    icon: CreditCard,
    badgeBg: 'bg-blue-50',
    badgeText: 'text-[#1677FF]',
    badgeBorder: 'border-blue-200',
  },
  dikemas: {
    label: 'Dikemas',
    icon: Package,
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    badgeBorder: 'border-sky-200',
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

const NEXT_STATUS: Partial<Record<OrderStatus, 'dikemas' | 'dikirim' | 'selesai'>> = {
  paid: 'dikemas',
  dikemas: 'dikirim',
  dikirim: 'selesai',
};

const NEXT_STATUS_LABELS: Record<'dikemas' | 'dikirim' | 'selesai', string> = {
  dikemas: 'Mulai Dikemas',
  dikirim: 'Tandai Dikirim',
  selesai: 'Selesaikan Pesanan',
};

function formatCurrency(value: number | string): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDateIndo(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<OrderHistoryPage | null>(null);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});
  const [activeTab, setActiveTab] = useState<AdminTabKey>('semua');
  const [pageNumber, setPageNumber] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Expanded logs state
  const [expandedLogs, setExpandedLogs] = useState<Record<number, boolean>>({});

  // Copy feedback states
  const [copiedOrderId, setCopiedOrderId] = useState<number | null>(null);
  const [copiedTrackingId, setCopiedTrackingId] = useState<number | null>(null);

  // Status update modal state
  const [statusModalOrder, setStatusModalOrder] = useState<OrderHistoryOrder | null>(null);
  const [statusNote, setStatusNote] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Cancel order modal state
  const [cancelModalOrder, setCancelModalOrder] = useState<OrderHistoryOrder | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const selectedTab = ADMIN_TABS.find((tab) => tab.key === activeTab);
  const activeStatus = selectedTab?.statusValue;

  const loadOrders = useCallback(async () => {
    if (!token) return;
    const response = await orderHistoryService.listAdminWithCounts(
      { page: pageNumber, per_page: 10, status: activeStatus, search },
      token
    );
    if (response.success && response.data) {
      setOrders(response.data.orders);
      setStatusCounts(response.data.statusCounts);
    } else {
      setError(response.error || 'Daftar pesanan tidak dapat dimuat.');
    }
    setLoading(false);
  }, [pageNumber, search, activeStatus, token]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    orderHistoryService
      .listAdminWithCounts(
        { page: pageNumber, per_page: 10, status: activeStatus, search },
        token
      )
      .then((response) => {
        if (!active) return;
        if (response.success && response.data) {
          setOrders(response.data.orders);
          setStatusCounts(response.data.statusCounts);
        } else {
          setError(response.error || 'Daftar pesanan tidak dapat dimuat.');
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Daftar pesanan tidak dapat dimuat.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pageNumber, search, activeStatus, token]);

  const handleTabChange = (tabKey: AdminTabKey) => {
    setActiveTab(tabKey);
    setPageNumber(1);
    setLoading(true);
    setError(null);
    setSuccess(null);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPageNumber(1);
    setSearch(searchInput.trim());
    setLoading(true);
    setError(null);
  };

  const handleResetSearch = () => {
    setSearchInput('');
    setSearch('');
    setPageNumber(1);
    setLoading(true);
    setError(null);
  };

  const handleCopyOrderNumber = (order: OrderHistoryOrder) => {
    navigator.clipboard.writeText(order.order_number);
    setCopiedOrderId(order.id);
    setTimeout(() => setCopiedOrderId(null), 2000);
  };

  const handleCopyTracking = (order: OrderHistoryOrder, trackingNumber: string) => {
    navigator.clipboard.writeText(trackingNumber);
    setCopiedTrackingId(order.id);
    setTimeout(() => setCopiedTrackingId(null), 2000);
  };

  const toggleLogs = (orderId: number) => {
    setExpandedLogs((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  // Open status update modal
  const openStatusModal = (order: OrderHistoryOrder) => {
    setStatusModalOrder(order);
    setStatusNote('');
    setTrackingNumber('');
    setError(null);
  };

  const handleConfirmStatusUpdate = async () => {
    if (!token || !statusModalOrder) return;
    const nextStatus = NEXT_STATUS[statusModalOrder.status];
    if (!nextStatus) return;
    if (nextStatus === 'dikirim' && !trackingNumber.trim()) {
      setError('Nomor resi wajib diisi sebelum pesanan dikirim.');
      return;
    }

    setIsUpdatingStatus(true);
    setError(null);
    setSuccess(null);

    const response = await orderHistoryService.updateAdminStatus(
      statusModalOrder.id,
      nextStatus,
      token,
      statusNote.trim() || undefined,
      trackingNumber.trim() || undefined
    );

    if (response.success) {
      setSuccess(
        `Pesanan ${statusModalOrder.order_number} berhasil diperbarui menjadi ${STATUS_CONFIG[nextStatus].label}.`
      );
      setStatusModalOrder(null);
      setStatusNote('');
      await loadOrders();
    } else {
      setError(response.error || 'Status pesanan gagal diperbarui.');
    }
    setIsUpdatingStatus(false);
  };

  // Open cancel modal
  const openCancelModal = (order: OrderHistoryOrder) => {
    setCancelModalOrder(order);
    setCancelReason('');
    setCancelError(null);
  };

  const handleConfirmCancel = async () => {
    if (!token || !cancelModalOrder) return;
    if (!cancelReason.trim()) {
      setCancelError('Alasan pembatalan pesanan wajib diisi.');
      return;
    }

    setIsCancelling(true);
    setCancelError(null);

    const response = await orderHistoryService.adminCancelOrder(
      cancelModalOrder.id,
      token,
      cancelReason.trim()
    );

    if (response.success) {
      setSuccess(`Pesanan ${cancelModalOrder.order_number} berhasil dibatalkan oleh admin.`);
      setCancelModalOrder(null);
      setCancelReason('');
      await loadOrders();
    } else {
      setCancelError(response.error || 'Gagal membatalkan pesanan.');
    }
    setIsCancelling(false);
  };

  const getTabCount = (tab: AdminTabItem): number => {
    if (tab.key === 'batal') {
      return (statusCounts.batal ?? 0) + (statusCounts.dibatalkan ?? 0);
    }
    return statusCounts[tab.countKey] ?? 0;
  };

  // Summary counts for KPI widgets
  const totalOrders = statusCounts.semua ?? 0;
  const needProcessCount = (statusCounts.paid ?? 0) + (statusCounts.dikemas ?? 0);
  const inDeliveryCount = statusCounts.dikirim ?? 0;
  const completedCount = statusCounts.selesai ?? 0;

  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
      {/* 1. Header Halaman & Ringkasan KPI */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
            Pesanan
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Cari pesanan dan perbarui status pemrosesannya.
          </p>
        </div>

        {orders && (
          <div className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#475569]">
            {totalOrders} pesanan
          </div>
        )}
      </div>

      {/* 2. KPI Summary Widgets */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Total Pesanan</span>
            <Layers className="w-4 h-4 text-[#1677FF]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-[#0F172A]">{totalOrders}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Perlu Diproses</span>
            <Package className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-amber-600">{needProcessCount}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Dalam Pengiriman</span>
            <Truck className="w-4 h-4 text-purple-600" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-purple-700">{inDeliveryCount}</p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Pesanan Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-black text-emerald-600">{completedCount}</p>
        </div>
      </div>

      {/* 3. Feedback Banners */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs sm:text-sm text-red-700 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="p-1 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-100"
            aria-label="Tutup notifikasi error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-700 animate-fadeIn">
          <div className="flex items-center gap-2.5">
            <Check className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="p-1 text-emerald-500 hover:text-emerald-700 rounded-lg hover:bg-emerald-100"
            aria-label="Tutup notifikasi sukses"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 4. Filter Tab Status Pesanan */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="flex min-w-max items-center gap-1 rounded-xl border border-[#E2E8F0] bg-white p-1">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            const count = getTabCount(tab);

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleTabChange(tab.key)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#1D4ED8]' : 'text-[#64748B]'}`} />
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-blue-100 text-[#1D4ED8]' : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Baris Pencarian & Kontrol */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nomor pesanan, nama pembeli, atau email..."
            className="w-full rounded-2xl border border-[#CBD5E1] bg-white py-2.5 pl-10 pr-20 text-xs sm:text-sm text-[#0F172A] outline-none transition-all focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15 shadow-2xs"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {searchInput && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="p-1 rounded-md text-[#94A3B8] hover:text-[#0F172A] transition-colors"
                title="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="px-2.5 py-1 rounded-lg bg-[#1677FF] text-white text-[11px] font-bold hover:bg-[#0F6AF0] transition-colors shadow-2xs"
            >
              Cari
            </button>
          </div>
        </form>

        {search && (
          <div className="flex items-center gap-2 text-xs text-[#64748B]">
            <span>Menampilkan hasil pencarian &ldquo;<strong>{search}</strong>&rdquo;</span>
            <button
              type="button"
              onClick={handleResetSearch}
              className="text-[#1677FF] font-semibold hover:underline"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* 6. Daftar Pesanan atau Empty/Loading States */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4 animate-pulse space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-40 bg-slate-200 rounded-lg" />
                <div className="h-6 w-24 bg-slate-200 rounded-full" />
              </div>
              <div className="h-4 w-64 bg-slate-100 rounded" />
              <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
                <div className="h-4 w-32 bg-slate-200 rounded" />
                <div className="h-9 w-28 bg-slate-200 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : orders?.data && orders.data.length > 0 ? (
        <div className="space-y-4">
          {orders.data.map((order) => {
            const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.belum_bayar;
            const StatusIcon = statusConfig.icon;
            const nextStatus = NEXT_STATUS[order.status];
            const logs = order.statusLogs || order.status_logs || [];
            const isExpanded = !!expandedLogs[order.id];
            const canCancel =
              order.status !== 'selesai' &&
              order.status !== 'batal' &&
              order.status !== 'dibatalkan';

            return (
              <article
                key={order.id}
                className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden"
              >
                {/* 6.1 Header Kartu */}
                <div className="px-5 sm:px-6 py-4 bg-[#F8FAFC]/90 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-[#0F172A] bg-white px-2.5 py-1 rounded-lg border border-[#E2E8F0]">
                        {order.order_number}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyOrderNumber(order)}
                        className="p-1 rounded-md text-[#94A3B8] hover:text-[#0F172A] hover:bg-white transition-colors cursor-pointer"
                        title="Salin nomor pesanan"
                        aria-label="Salin nomor pesanan"
                      >
                        {copiedOrderId === order.id ? (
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

                {/* 6.2 Data Pembeli & Rincian Pesanan */}
                <div className="p-5 sm:p-6 space-y-4">
                  {/* Info Pembeli */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#334155] pb-2 border-b border-[#F1F5F9]">
                    <span className="font-bold text-[#0F172A]">Pembeli:</span>
                    <span>{order.user?.name || 'Pelanggan'}</span>
                    <span className="text-[#94A3B8]">&bull;</span>
                    <span className="text-[#64748B]">{order.user?.email || '—'}</span>
                  </div>

                  {/* Daftar Item Produk */}
                  <div className="divide-y divide-[#F1F5F9]">
                    {order.items && order.items.length > 0 ? (
                      order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center shrink-0 border border-[#C5E8FF]">
                              <Sparkles className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                                {item.product_name}
                              </h4>
                              <p className="text-[11px] text-[#64748B] mt-0.5">
                                Ukuran: <span className="font-semibold text-[#0F172A]">{item.size_label}</span> &bull; Qty: {item.quantity} pcs
                                {item.design_type && (
                                  <span className="ml-2 inline-block px-1.5 py-0.2 rounded-md bg-[#F1F5F9] text-[10px] text-[#475569] font-medium uppercase">
                                    {item.design_type}
                                  </span>
                                )}
                              </p>
                              {item.design_file && (
                                <a
                                  href={resolveApiAssetUrl(item.design_file.file_path)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1677FF] hover:underline"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  File desain: {item.design_file.original_name}
                                </a>
                              )}
                              {item.design_template && (
                                <p className="mt-1 text-[11px] text-[#64748B]">
                                  Template desain: <span className="font-semibold text-[#334155]">{item.design_template.name}</span>
                                </p>
                              )}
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
                      <p className="text-xs text-[#64748B] italic">Tidak ada item tercatat.</p>
                    )}

                    {order.items && order.items.length > 3 && (
                      <p className="pt-2 text-[11px] font-semibold text-[#1677FF]">
                        +{order.items.length - 3} produk cetak lainnya
                      </p>
                    )}
                  </div>

                  {/* 6.3 Pengiriman & Resi */}
                  {order.shipment && (
                    <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#64748B]">
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
                        <span className="truncate">
                          Tujuan: <strong className="text-[#0F172A]">{order.shipment.recipient_name}</strong> ({order.shipment.city}, {order.shipment.province}) via{' '}
                          <strong className="text-[#0F172A] uppercase">{order.shipment.courier}</strong> ({order.shipment.service})
                        </span>
                      </div>

                      {order.shipment.tracking_number ? (
                        <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-[#E2E8F0]">
                          <Truck className="w-3.5 h-3.5 text-purple-600" />
                          <span className="text-[11px] font-mono font-bold text-[#0F172A]">
                            Resi: {order.shipment.tracking_number}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyTracking(order, order.shipment?.tracking_number || '')}
                            className="p-0.5 text-[#94A3B8] hover:text-[#0F172A] transition-colors cursor-pointer"
                            title="Salin nomor resi"
                          >
                            {copiedTrackingId === order.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                          Resi belum diterbitkan
                        </span>
                      )}
                    </div>
                  )}

                  {/* Catatan Pembeli */}
                  {order.note && (
                    <div className="px-3.5 py-2 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2">
                      <span className="font-bold shrink-0">Catatan Pembeli:</span>
                      <span className="italic">{order.note}</span>
                    </div>
                  )}

                  {/* 6.4 Timeline Riwayat Status */}
                  {logs.length > 0 && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => toggleLogs(order.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-[#1677FF] hover:text-[#0F6AF0] transition-colors cursor-pointer"
                      >
                        <span>{isExpanded ? 'Sembunyikan Log Status' : 'Lihat Log Perubahan Status'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>

                      {isExpanded && (
                        <div className="mt-2.5 p-3.5 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] space-y-2.5 animate-fadeIn">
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
                                <p className="text-[11px] text-[#64748B] mt-0.5">
                                  Oleh: <span className="font-semibold capitalize">{log.changed_by_type}</span>
                                  {log.note ? ` — "${log.note}"` : ''}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 6.5 Footer Kartu: Grand Total & Aksi Admin */}
                <div className="px-5 sm:px-6 py-4 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] text-[#64748B] block">Grand Total:</span>
                    <span className="text-base sm:text-lg font-black text-[#1677FF]">
                      {formatCurrency(order.grand_total)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Tombol Batalkan Pesanan oleh Admin */}
                    {canCancel && (
                      <button
                        type="button"
                        onClick={() => openCancelModal(order)}
                        className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 active:bg-red-100 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Batalkan Pesanan
                      </button>
                    )}

                    {/* Tombol Progresi Status */}
                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => openStatusModal(order)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] active:bg-[#0B57CC] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        {nextStatus === 'dikemas' ? (
                          <Package className="w-3.5 h-3.5" />
                        ) : nextStatus === 'dikirim' ? (
                          <Truck className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        <span>{NEXT_STATUS_LABELS[nextStatus]}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}

          {/* 6.6 Kontrol Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <p className="text-xs text-[#64748B]">
              Menampilkan halaman <strong>{orders.current_page}</strong> dari <strong>{orders.last_page}</strong> ({orders.total} pesanan total)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={orders.current_page <= 1}
                onClick={() => {
                  setPageNumber((curr) => Math.max(1, curr - 1));
                  setLoading(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </button>
              <button
                type="button"
                disabled={orders.current_page >= orders.last_page}
                onClick={() => {
                  setPageNumber((curr) => curr + 1);
                  setLoading(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs cursor-pointer"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-8 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-[#F1F5F9] text-[#64748B] flex items-center justify-center">
            <Layers className="w-7 h-7" />
          </div>
          <h3 className="mt-4 text-base font-bold text-[#0F172A]">
            {search ? 'Tidak ada pesanan yang sesuai pencarian' : 'Belum ada pesanan pada status ini'}
          </h3>
          <p className="mt-1 text-xs text-[#64748B] max-w-sm mx-auto">
            {search
              ? `Tidak ditemukan pesanan dengan kata kunci "${search}". Coba periksa kembali ejaan nomor pesanan atau nama pelanggan.`
              : `Saat ini belum ada pesanan dengan status "${selectedTab?.label || activeTab}". Pesanan yang masuk akan otomatis tampil di sini.`}
          </p>
          {search && (
            <button
              type="button"
              onClick={handleResetSearch}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677FF] text-white text-xs font-bold hover:bg-[#0F6AF0] shadow-xs cursor-pointer"
            >
              Reset Pencarian
            </button>
          )}
        </div>
      )}

      {/* 7. Modal Konfirmasi Pembaruan Status */}
      {statusModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#F1F5F9]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center">
                  <PackageCheck className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#0F172A]">Perbarui Status Pesanan</h3>
              </div>
              <button
                type="button"
                onClick={() => setStatusModalOrder(null)}
                className="p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-[#64748B] space-y-2">
              <p>
                Nomor Pesanan: <strong className="text-[#0F172A] font-mono">{statusModalOrder.order_number}</strong>
              </p>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#94A3B8] block">Status Saat Ini:</span>
                  <span className="font-bold text-[#0F172A]">
                    {STATUS_CONFIG[statusModalOrder.status]?.label || statusModalOrder.status}
                  </span>
                </div>
                <span className="text-[#94A3B8]">&rarr;</span>
                <div>
                  <span className="text-[10px] text-[#94A3B8] block">Status Baru:</span>
                  <span className="font-bold text-[#1677FF]">
                    {NEXT_STATUS[statusModalOrder.status]
                      ? STATUS_CONFIG[NEXT_STATUS[statusModalOrder.status]!].label
                      : '—'}
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="status-note-input" className="block font-bold text-[#0F172A] mb-1">
                  Catatan Progres (Opsional):
                </label>
                <input
                  id="status-note-input"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Contoh: Pesanan selesai dicetak dan diteruskan ke kurir."
                  maxLength={255}
                  className="w-full rounded-xl border border-[#CBD5E1] p-2.5 text-xs text-[#0F172A] outline-none focus:border-[#1677FF]"
                />
                <span className="text-[10px] text-[#94A3B8] mt-1 block">
                  Catatan ini akan tersimpan pada riwayat pesanan yang dapat dilihat pelanggan.
                </span>
              </div>
              {NEXT_STATUS[statusModalOrder.status] === 'dikirim' && (
                <div>
                  <label htmlFor="tracking-number-input" className="mb-1 block font-bold text-[#0F172A]">Nomor resi</label>
                  <input id="tracking-number-input" value={trackingNumber} onChange={(event) => setTrackingNumber(event.target.value)} placeholder="Masukkan nomor resi kurir" maxLength={100} required className="w-full rounded-xl border border-[#CBD5E1] p-2.5 text-xs text-[#0F172A] outline-none focus:border-[#1677FF]" />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={() => setStatusModalOrder(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isUpdatingStatus}
                onClick={handleConfirmStatusUpdate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1677FF] text-white text-xs font-bold hover:bg-[#0F6AF0] disabled:opacity-50 shadow-xs cursor-pointer"
              >
                {isUpdatingStatus && <LoaderCircle className="w-3.5 h-3.5 animate-spin" />}
                <span>Konfirmasi Pembaruan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. Modal Pembatalan Pesanan oleh Admin */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-red-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-red-50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
                  <XCircle className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#0F172A]">Batalkan Pesanan Toko</h3>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalOrder(null)}
                className="p-1 rounded-lg text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#64748B]">
              Anda akan membatalkan pesanan <strong className="text-[#0F172A] font-mono">{cancelModalOrder.order_number}</strong> milik <strong className="text-[#0F172A]">{cancelModalOrder.user?.name || 'Pelanggan'}</strong>. Aksi ini tidak dapat dibatalkan.
            </p>

            {cancelError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{cancelError}</span>
              </div>
            )}

            <div>
              <label htmlFor="cancel-reason-textarea" className="block text-xs font-bold text-[#0F172A] mb-1">
                Alasan Pembatalan <span className="text-red-500">*</span>:
              </label>
              <textarea
                id="cancel-reason-textarea"
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Tuliskan alasan pembatalan pesanan..."
                maxLength={255}
                className="w-full rounded-xl border border-[#CBD5E1] p-2.5 text-xs text-[#0F172A] outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500"
              />

              {/* Quick Reason Pills */}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[
                  'Stok bahan baku tidak mencukupi',
                  'File desain tidak memenuhi syarat cetak',
                  'Permintaan pembatalan dari pembeli',
                  'Alamat pengiriman di luar jangkauan',
                ].map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => setCancelReason(reason)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] transition-colors"
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setCancelModalOrder(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={isCancelling || !cancelReason.trim()}
                onClick={handleConfirmCancel}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50 shadow-xs cursor-pointer"
              >
                {isCancelling && <LoaderCircle className="w-3.5 h-3.5 animate-spin" />}
                <span>Konfirmasi Pembatalan</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
