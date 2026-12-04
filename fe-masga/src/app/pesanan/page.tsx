'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Package,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { orderHistoryService } from '@/services/orderHistoryService';
import type { OrderHistoryOrder, OrderHistoryPage, OrderStatus } from '@/types/orderHistory';
import { OrderTabs, TabKey } from '@/features/order-history/components/OrderTabs';
import { OrderSearchBar } from '@/features/order-history/components/OrderSearchBar';
import { OrderCard } from '@/features/order-history/components/OrderCard';
import { CancelOrderModal } from '@/features/order-history/components/CancelOrderModal';
import { OrderHistorySkeleton } from '@/features/order-history/components/OrderHistorySkeleton';
import { OrderHistoryEmpty } from '@/features/order-history/components/OrderHistoryEmpty';

export default function OrderHistoryPage() {
  const router = useRouter();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('semua');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>(undefined);
  const [search, setSearch] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  const [ordersPage, setOrdersPage] = useState<OrderHistoryPage | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [cancelModalOrder, setCancelModalOrder] = useState<OrderHistoryOrder | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 1. Auth Guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/pesanan');
    }
  }, [authLoading, isAuthenticated, router]);

  // 2. Fetch Orders Data
  const loadOrders = useCallback(
    (targetPage: number, targetStatus?: OrderStatus, targetSearch?: string, userToken?: string) => {
      if (!userToken) return;
      setLoading(true);
      setError(null);

      orderHistoryService
        .list(
          {
            page: targetPage,
            per_page: 10,
            status: targetStatus,
            search: targetSearch,
          },
          userToken
        )
        .then((res) => {
          if (res.success && res.data) {
            setOrdersPage(res.data);
          } else {
            setError(res.error || 'Gagal memuat daftar pesanan.');
          }
          setLoading(false);
        })
        .catch(() => {
          setError('Terjadi kendala saat menghubungi server.');
          setLoading(false);
        });
    },
    []
  );

  useEffect(() => {
    if (!token) return;

    let active = true;

    orderHistoryService
      .list(
        {
          page,
          per_page: 10,
          status: statusFilter,
          search,
        },
        token
      )
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setOrdersPage(res.data);
          setError(null);
        } else {
          setError(res.error || 'Gagal memuat daftar pesanan.');
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Terjadi kendala saat menghubungi server.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter, search, token]);

  // 3. Tab & Search Handlers
  const handleTabChange = (tab: TabKey, statusValue?: OrderStatus) => {
    setLoading(true);
    setActiveTab(tab);
    setStatusFilter(statusValue);
    setPage(1);
  };

  const handleSearch = (query: string) => {
    setLoading(true);
    setSearch(query);
    setPage(1);
  };

  const handleResetFilter = () => {
    setLoading(true);
    setActiveTab('semua');
    setStatusFilter(undefined);
    setSearch('');
    setPage(1);
  };

  // 4. Cancel Order Flow
  const handleOpenCancelModal = (order: OrderHistoryOrder) => {
    setCancelModalOrder(order);
  };

  const handleConfirmCancel = async (orderId: number, reason: string) => {
    if (!token) return;

    const res = await orderHistoryService.cancelOrder(orderId, token, reason);
    if (!res.success) {
      throw new Error(res.error || 'Pesanan tidak dapat dibatalkan.');
    }

    setToast({
      type: 'success',
      message: `Pesanan #${cancelModalOrder?.order_number || orderId} berhasil dibatalkan.`,
    });

    // Refresh daftar pesanan
    loadOrders(page, statusFilter, search, token);

    // Auto dismiss toast
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const isFiltered = activeTab !== 'semua' || Boolean(search);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ── Top Header Bar ───────────────────────────────────────────── */}
      <div className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#0F172A]">Riwayat Pesanan</span>
            {ordersPage && ordersPage.total > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#EAF4FF] text-[#1677FF] text-[11px] font-bold border border-[#C5E8FF]">
                {ordersPage.total}
              </span>
            )}
          </div>

          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF4FF] hover:bg-[#C5E8FF]/60 text-[#1677FF] text-xs font-bold transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Belanja Lagi</span>
          </Link>
        </div>
      </div>

      {/* ── Main Content Area ────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Title & Introduction */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold border border-[#C5E8FF] mb-2">
              <Package className="w-3.5 h-3.5" />
              <span>Manajemen Pesanan Pembeli</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A]">
              Riwayat Pesanan Saya
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1 max-w-2xl">
              Pantau progres cetak stiker, status pembayaran, nomor resi pengiriman, hingga riwayat selesai secara transparan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => token && loadOrders(page, statusFilter, search, token)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] hover:bg-[#F8FAFC] text-xs font-semibold shadow-2xs transition-all disabled:opacity-50 cursor-pointer"
            title="Segarkan data pesanan"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 animate-fadeIn ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-xs opacity-70 hover:opacity-100"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Global Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold block">Gagal Memuat Data:</span>
              <p className="mt-0.5">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => token && loadOrders(page, statusFilter, search, token)}
              className="underline text-xs font-bold"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Controls: Tabs & Search */}
        <div className="space-y-3">
          <OrderTabs
            activeTab={activeTab}
            onTabChange={handleTabChange}
            disabled={loading}
          />

          <OrderSearchBar
            value={search}
            onSearch={handleSearch}
            disabled={loading}
          />
        </div>

        {/* Order Cards List */}
        {loading ? (
          <OrderHistorySkeleton />
        ) : ordersPage && ordersPage.data.length > 0 ? (
          <div className="space-y-4">
            {ordersPage.data.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onOpenCancelModal={handleOpenCancelModal}
              />
            ))}

            {/* Pagination Controls */}
            {ordersPage.last_page > 1 && (
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#64748B]">
                  Halaman <strong className="text-[#0F172A]">{ordersPage.current_page}</strong> dari{' '}
                  <strong className="text-[#0F172A]">{ordersPage.last_page}</strong> ({ordersPage.total} total pesanan)
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={ordersPage.current_page <= 1 || loading}
                    onClick={() => {
                      setLoading(true);
                      setPage((prev) => Math.max(1, prev - 1));
                    }}
                    className="p-2 rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Halaman sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: ordersPage.last_page }, (_, i) => i + 1)
                    .filter((p) => {
                      const cur = ordersPage.current_page;
                      return p === 1 || p === ordersPage.last_page || Math.abs(p - cur) <= 1;
                    })
                    .map((p, idx, arr) => {
                      const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;

                      return (
                        <React.Fragment key={p}>
                          {showEllipsis && (
                            <span className="px-1 text-xs text-[#94A3B8]">&hellip;</span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setLoading(true);
                              setPage(p);
                            }}
                            disabled={loading}
                            className={`min-w-8 h-8 px-2 rounded-xl text-xs font-bold transition-all ${
                              p === ordersPage.current_page
                                ? 'bg-[#1677FF] text-white shadow-xs'
                                : 'border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                            }`}
                          >
                            {p}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    disabled={ordersPage.current_page >= ordersPage.last_page || loading}
                    onClick={() => {
                      setLoading(true);
                      setPage((prev) => Math.min(ordersPage.last_page, prev + 1));
                    }}
                    className="p-2 rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Halaman berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <OrderHistoryEmpty
            isFiltered={isFiltered}
            onResetFilter={handleResetFilter}
          />
        )}
      </div>

      {/* Modal Dialog Pembatalan Pesanan */}
      <CancelOrderModal
        order={cancelModalOrder}
        isOpen={Boolean(cancelModalOrder)}
        onClose={() => setCancelModalOrder(null)}
        onConfirmCancel={handleConfirmCancel}
      />
    </div>
  );
}
