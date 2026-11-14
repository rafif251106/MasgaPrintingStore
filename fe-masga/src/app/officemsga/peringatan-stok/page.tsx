'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { stockAlertService } from '@/services/stockAlertService';
import { StockAlertItem, StockAlertPaginationMeta } from '@/types/stockAlert';
import StockAlertStats from '@/components/admin/stock/StockAlertStats';
import StockAlertList from '@/components/admin/stock/StockAlertList';
import RestockModal from '@/components/admin/stock/RestockModal';
import {
  AlertTriangle,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Package,
} from 'lucide-react';
import Link from 'next/link';
import Button from '@/components/ui/Button';

export default function PeringatanStokPage() {
  const router = useRouter();
  const { token, isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  // Route Guard: Proteksi akses khusus admin penjual
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || !isAdmin) {
        router.push('/officemsga/login');
      }
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  // Data States
  const [alerts, setAlerts] = useState<StockAlertItem[]>([]);
  const [meta, setMeta] = useState<StockAlertPaginationMeta | undefined>(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Modal State
  const [activeAlertForRestock, setActiveAlertForRestock] = useState<StockAlertItem | null>(null);

  // Action Loading States
  const [markingAll, setMarkingAll] = useState<boolean>(false);
  const [markingId, setMarkingId] = useState<number | null>(null);

  // Feedback Notification Toast
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Manual refresh trigger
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

  // Reactive data loader on filter / auth change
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

  // Handle Mark as Read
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

  // Handle Mark All Read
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

  // Handle Restock Confirmation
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
      // Auto-refresh list to update the stock status
      handleRefresh();
      return true;
    } else {
      showToast('error', res.error || 'Gagal memperbarui stok varian.');
      return false;
    }
  };

  if (authLoading || (!isAuthenticated && loading)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-3" />
        <p className="text-xs text-[#64748B]">Memverifikasi otorisasi admin penjual...</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl">
      {/* Toast Notification */}
      {feedback && (
        <div
          className={`fixed top-6 right-6 z-50 p-4 rounded-2xl shadow-xl border flex items-center gap-3 transition-all animate-fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="text-xs font-semibold">{feedback.text}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">
              Rule-Based Inventory
            </span>
            <span className="text-xs text-[#64748B]">Sistem Peringatan Stok Otomatis</span>
          </div>
          <h1 className="text-2xl font-bold text-[#0F172A] flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            <span>Peringatan Stok Menipis</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-1 max-w-2xl leading-relaxed">
            Pantau varian produk stiker yang stoknya berada di bawah ambang batas minimum.
            Lakukan restok cepat langsung sebelum stok fisik bahan habis dan pesanan pembeli terhambat.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
            className="rounded-full text-xs font-bold"
          >
            Segarkan
          </Button>

          <Link href="/officemsga/produk">
            <Button
              type="button"
              variant="primary"
              size="sm"
              leftIcon={<Package className="w-3.5 h-3.5" />}
              className="rounded-full text-xs font-bold bg-[#1677FF] hover:bg-[#0F6AF0] text-white shadow-sm shadow-[#1677FF]/20"
            >
              Kelola Semua Produk
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Statistical Metric Cards */}
      <StockAlertStats alerts={alerts} totalAlertsCount={meta?.total ?? alerts.length} />

      {/* 3. Main Alert List & Filter Controls */}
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

      {/* 4. Pagination (if applicable) */}
      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between bg-white px-6 py-4 rounded-2xl border border-[#E2E8F0] text-xs text-[#64748B]">
          <span>
            Menampilkan {meta.from ?? 1} - {meta.to ?? alerts.length} dari total {meta.total} peringatan
          </span>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-lg text-xs"
            >
              Sebelumnya
            </Button>
            <span className="font-bold text-[#0F172A] px-2">
              Halaman {currentPage} / {meta.last_page}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage >= meta.last_page}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="rounded-lg text-xs"
            >
              Selanjutnya
            </Button>
          </div>
        </div>
      )}

      {/* 5. Restock Modal Dialog */}
      <RestockModal
        isOpen={activeAlertForRestock !== null}
        onClose={() => setActiveAlertForRestock(null)}
        alertItem={activeAlertForRestock}
        onConfirmRestock={handleConfirmRestock}
      />
    </div>
  );
}

