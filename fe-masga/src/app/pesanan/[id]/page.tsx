'use client';

import React, { use, useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ShoppingBag,
  ArrowLeft,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { orderHistoryService } from '@/services/orderHistoryService';
import type { OrderHistoryOrder } from '@/types/orderHistory';
import { OrderDetailHeader } from '@/features/order-detail/components/OrderDetailHeader';
import { OrderStatusStepper } from '@/features/order-detail/components/OrderStatusStepper';
import { OrderDetailItems } from '@/features/order-detail/components/OrderDetailItems';
import { OrderDetailShipping } from '@/features/order-detail/components/OrderDetailShipping';
import { OrderDetailPayment } from '@/features/order-detail/components/OrderDetailPayment';
import { OrderDetailTimeline } from '@/features/order-detail/components/OrderDetailTimeline';
import { OrderDetailSummary } from '@/features/order-detail/components/OrderDetailSummary';
import { CompleteOrderModal } from '@/features/order-detail/components/CompleteOrderModal';
import { OrderDetailSkeleton } from '@/features/order-detail/components/OrderDetailSkeleton';
import { CancelOrderModal } from '@/features/order-history/components/CancelOrderModal';

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

function OrderDetailContent({ params }: OrderDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  const orderId = parseInt(id, 10);

  const { token, isAuthenticated, isLoading: authLoading } = useAuth();

  const [order, setOrder] = useState<OrderHistoryOrder | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modal States
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 1. Auth Guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push(`/login?redirect=/pesanan/${id}`);
    }
  }, [authLoading, isAuthenticated, router, id]);

  // 2. Fetch Order Data
  const fetchOrder = useCallback(
    (showRefreshSpinner = false) => {
      if (!token || isNaN(orderId)) return;

      if (showRefreshSpinner) {
        setRefreshing(true);
      }
      setError(null);

      orderHistoryService
        .getDetail(orderId, token)
        .then((res) => {
          if (res.success && res.data) {
            setOrder(res.data);
          } else {
            setError(res.error || 'Detail pesanan tidak ditemukan atau tidak dapat dimuat.');
          }
          setLoading(false);
          setRefreshing(false);
        })
        .catch(() => {
          setError('Terjadi kendala saat menghubungi server.');
          setLoading(false);
          setRefreshing(false);
        });
    },
    [orderId, token]
  );

  useEffect(() => {
    if (!token || isNaN(orderId)) return;

    let active = true;

    orderHistoryService
      .getDetail(orderId, token)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setOrder(res.data);
        } else {
          setError(res.error || 'Detail pesanan tidak ditemukan atau tidak dapat dimuat.');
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
  }, [orderId, token]);

  // 3. Handle Cancel Order
  const handleConfirmCancel = async (targetOrderId: number, reason: string) => {
    if (!token) return;
    const res = await orderHistoryService.cancelOrder(targetOrderId, token, reason);
    if (res.success) {
      setToast({
        type: 'success',
        message: 'Pesanan berhasil dibatalkan.',
      });
      fetchOrder();
    } else {
      throw new Error(res.error || 'Gagal membatalkan pesanan.');
    }
  };

  // 4. Handle Complete Order
  const handleConfirmComplete = async () => {
    if (!token || !order) return;
    setIsCompleting(true);

    const res = await orderHistoryService.completeOrder(order.id, token);
    if (res.success) {
      setToast({
        type: 'success',
        message: 'Pesanan telah berhasil dikonfirmasi selesai! Terima kasih.',
      });
      setIsCompleteModalOpen(false);
      fetchOrder();
    } else {
      setToast({
        type: 'error',
        message: res.error || 'Gagal mengonfirmasi penyelesaian pesanan.',
      });
    }
    setIsCompleting(false);
  };

  if (isNaN(orderId)) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-red-200 p-8 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-[#0F172A]">ID Pesanan Tidak Valid</h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Nomor parameter pesanan yang diminta tidak sesuai format.
          </p>
          <Link
            href="/pesanan"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677FF] text-white text-xs font-bold hover:bg-[#0F6AF0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Riwayat Pesanan</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Toast Notification */}
        {toast && (
          <div
            className={`fixed top-4 right-4 z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-lg border text-xs sm:text-sm font-medium animate-fadeIn ${
              toast.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-800 border-red-200'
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
              className="p-1 rounded-md hover:bg-black/5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <OrderDetailSkeleton />
        ) : error || !order ? (
          /* Error State */
          <div className="bg-white rounded-3xl border border-red-200 p-8 sm:p-12 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              Pesanan Tidak Ditemukan
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto">
              {error || 'Data pesanan yang Anda tuju mungkin sudah kedaluwarsa atau tidak terdaftar pada akun Anda.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => fetchOrder(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] shadow-2xs transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Coba Muat Ulang</span>
              </button>
              <Link
                href="/pesanan"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1677FF] text-white text-xs font-bold hover:bg-[#0F6AF0] shadow-xs transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Buka Riwayat Pesanan</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Main Content */
          <>
            {/* Header Pesanan & Nomor */}
            <OrderDetailHeader order={order} />

            {/* Stepper Progres Status */}
            <OrderStatusStepper order={order} />

            {/* 2 Kolom Layout: Kiri Rincian, Kanan Ringkasan */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Kolom Kiri: Produk, Pengiriman, Pembayaran, Log Status */}
              <div className="lg:col-span-2 space-y-6">
                {/* Daftar Item Produk */}
                <OrderDetailItems items={order.items || []} note={order.note} />

                {/* Informasi Pengiriman */}
                <OrderDetailShipping
                  shipment={order.shipment}
                  shippedAt={order.shipped_at}
                  completedAt={order.completed_at}
                />

                {/* Informasi Pembayaran */}
                <OrderDetailPayment order={order} payment={order.payment} />

                {/* Riwayat Timeline Log Status */}
                <OrderDetailTimeline
                  logs={order.statusLogs || order.status_logs || []}
                />
              </div>

              {/* Kolom Kanan: Rincian Biaya & Aksi Sticky */}
              <div className="space-y-6 lg:sticky lg:top-6">
                <OrderDetailSummary
                  order={order}
                  onOpenCancelModal={() => setIsCancelModalOpen(true)}
                  onOpenCompleteModal={() => setIsCompleteModalOpen(true)}
                />
              </div>
            </div>
          </>
        )}

        {/* Modal Batalkan Pesanan */}
        {order && (
          <CancelOrderModal
            order={order}
            isOpen={isCancelModalOpen}
            onClose={() => setIsCancelModalOpen(false)}
            onConfirmCancel={handleConfirmCancel}
          />
        )}

        {/* Modal Konfirmasi Pesanan Selesai */}
        {order && (
          <CompleteOrderModal
            order={order}
            isOpen={isCompleteModalOpen}
            isSubmitting={isCompleting}
            onClose={() => setIsCompleteModalOpen(false)}
            onConfirm={handleConfirmComplete}
          />
        )}
      </div>
    </main>
  );
}

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <OrderDetailSkeleton />
          </div>
        </div>
      }
    >
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
