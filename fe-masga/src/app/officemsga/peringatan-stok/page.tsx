'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { stockAlertService } from '@/services/stockAlertService';
import { StockAlertItem, StockAlertPaginationMeta } from '@/types/stockAlert';
import StockAlertStats from '@/components/admin/stock/StockAlertStats';
import StockAlertList from '@/components/admin/stock/StockAlertList';
import RestockModal from '@/components/admin/stock/RestockModal';
import {
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Package,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function PeringatanStokPage() {
  const router = useRouter();
  const { token, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.replace('/officemsga/login');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  const [alerts, setAlerts] = useState<StockAlertItem[]>([]);
  const [meta, setMeta] = useState<StockAlertPaginationMeta | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [activeAlertForRestock, setActiveAlertForRestock] = useState<StockAlertItem | null>(null);
  const [markingAll, setMarkingAll] = useState<boolean>(false);
  const [markingId, setMarkingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    const isReadParam =
      statusFilter === 'unread' ? false : statusFilter === 'read' ? true : undefined;

    const res = await stockAlertService.getStockAlerts(
      {
        q: searchQuery.trim() || undefined,
        is_read: isReadParam,
        page: currentPage,
        per_page: 25,
      },
      token
    );

    if (res.success && res.data) {
      setAlerts(res.data.items);
      setMeta(res.data.meta);
    } else {
      showToast('error', res.error || 'Gagal menyegarkan data peringatan stok.');
    }

    setIsRefreshing(false);
  }, [searchQuery, statusFilter, currentPage, token]);

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return;

    let active = true;
    const isReadParam =
      statusFilter === 'unread' ? false : statusFilter === 'read' ? true : undefined;

    stockAlertService
      .getStockAlerts(
        {
          q: searchQuery.trim() || undefined,
          is_read: isReadParam,
          page: currentPage,
          per_page: 25,
        },
        token
      )
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setAlerts(res.data.items);
          setMeta(res.data.meta);
        } else {
          showToast('error', res.error || 'Gagal memuat daftar peringatan stok.');
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setIsRefreshing(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin, searchQuery, statusFilter, currentPage, token]);

  const handleMarkRead = async (id: number) => {
    setMarkingId(id);
    const res = await stockAlertService.markRead(id, token);
    setMarkingId(null);

    if (res.success && res.data) {
      setAlerts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, is_read: true } : item))
      );
      showToast('success', 'Peringatan stok ditandai sebagai telah dibaca.');
    } else {
      showToast('error', res.error || 'Gagal menandai peringatan stok.');
    }
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    const res = await stockAlertService.markAllRead(token);
    setMarkingAll(false);

    if (res.success) {
      setAlerts((prev) => prev.map((item) => ({ ...item, is_read: true })));
      showToast('success', 'Seluruh peringatan stok berhasil ditandai sebagai telah dibaca.');
    } else {
      showToast('error', res.error || 'Gagal menandai seluruh peringatan.');
    }
  };

  const handleConfirmRestock = async (
    productId: number,
    variantId: number,
    quantity: number
  ): Promise<boolean> => {
    const res = await stockAlertService.restockVariant(productId, variantId, quantity, token);

    if (res.success && res.data) {
      showToast(
        'success',
        `Berhasil menambahkan ${quantity} pcs. Stok sekarang ${res.data.stock} pcs.`
      );
      void handleRefresh();
      return true;
    } else {
      showToast('error', res.error || 'Gagal memperbarui stok varian.');
      return false;
    }
  };

  if (authLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#1677FF] mb-2" />
        <p className="text-xs text-[#64748B]">Memverifikasi akses admin...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto min-w-0 w-full max-w-7xl space-y-5 overflow-x-hidden p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
            Peringatan Stok Menipis
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Tinjau stok di bawah batas minimum dan catat penambahan stok.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Muat ulang</span>
          </button>

          <Link
            href="/officemsga/produk"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
          >
            <Package className="w-3.5 h-3.5" />
            <span>Kelola Produk</span>
          </Link>
        </div>
      </header>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-semibold underline hover:no-underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Stats */}
      <StockAlertStats alerts={alerts} totalAlertsCount={meta?.total ?? alerts.length} />

      {/* List */}
      <StockAlertList
        alerts={alerts}
        loading={loading}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(status) => {
          setStatusFilter(status);
          setCurrentPage(1);
        }}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
        onOpenRestockModal={(alert) => setActiveAlertForRestock(alert)}
        markingAll={markingAll}
        markingId={markingId}
      />

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-[#E2E8F0] text-xs text-[#64748B]">
          <span>
            Menampilkan {meta.from ?? 1}–{meta.to ?? alerts.length} dari {meta.total} peringatan
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <span className="font-semibold text-[#0F172A] px-2">
              {currentPage} / {meta.last_page}
            </span>
            <button
              type="button"
              disabled={currentPage >= meta.last_page}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      <RestockModal
        isOpen={activeAlertForRestock !== null}
        onClose={() => setActiveAlertForRestock(null)}
        alertItem={activeAlertForRestock}
        onConfirmRestock={handleConfirmRestock}
      />
    </main>
  );
}
