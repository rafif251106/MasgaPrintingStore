'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShieldCheck, AlertCircle, Loader2, ExternalLink } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { paymentService } from '@/services/paymentService';
import type { OrderDetail, OrderPayment, OrderStatus, PaymentStatus } from '@/types/payment';
import { PaymentStatusBanner } from '@/features/payment/components/PaymentStatusBanner';
import { PaymentMethodCard } from '@/features/payment/components/PaymentMethodCard';
import { OrderSummaryCard } from '@/features/payment/components/OrderSummaryCard';
import { CheckPaymentButton } from '@/features/payment/components/CheckPaymentButton';

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

const MIDTRANS_SIMULATOR_BASE = 'https://simulator.sandbox.midtrans.com';

interface SimulatorForm {
  action: string;
  fields: Record<string, string>;
  journeyIdPrefix?: string;
}

function getPaymentSimulatorForm(payment: OrderPayment): SimulatorForm | null {
  if (payment.method === 'qris') {
    if (!payment.qr_string) return null;

    return {
      action: `${MIDTRANS_SIMULATOR_BASE}/v2/qris/payment`,
      fields: { qrCodeUrl: payment.qr_string },
      journeyIdPrefix: 'qris-mpm',
    };
  }

  const bank = (payment.bank || 'bca').toLowerCase();

  if (bank === 'bca' || bank === 'bni') {
    if (!payment.va_number) return null;

    return {
      action: `${MIDTRANS_SIMULATOR_BASE}/${bank}/va/inquiry`,
      fields: { va_number: payment.va_number },
    };
  }

  if (bank === 'bri') {
    if (!payment.va_number) return null;

    return {
      action: `${MIDTRANS_SIMULATOR_BASE}/openapi/va/inquiry?bank=bri`,
      fields: { bank: 'BRI', vaNumber: payment.va_number },
    };
  }

  if (bank === 'mandiri') {
    const [billerCode, ...billKeyParts] = (payment.va_number || '').trim().split(/\s+/);
    const billKey = billKeyParts.join('');
    if (!billerCode || !billKey) return null;

    return {
      action: `${MIDTRANS_SIMULATOR_BASE}/openapi/va/inquiry?bank=mandiri`,
      fields: {
        bank: 'MANDIRI',
        billerCode,
        billKey,
        vaNumber: `${billerCode}${billKey}`,
      },
    };
  }

  return null;
}

function submitSimulatorForm(simulatorForm: SimulatorForm): void {
  const form = document.createElement('form');
  form.method = 'POST';
  let action = simulatorForm.action;
  if (simulatorForm.journeyIdPrefix) {
    const uuid = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const journeyId = `${simulatorForm.journeyIdPrefix}-${uuid}`;
    action = `${action}?journeyId=${encodeURIComponent(journeyId)}`;
  }
  form.action = action;
  form.target = '_blank';
  form.setAttribute('rel', 'noopener noreferrer');
  form.style.display = 'none';

  for (const [name, value] of Object.entries(simulatorForm.fields)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
  form.remove();
}

function computeTimeLeft(expiresAt: string | null | undefined): TimeLeft | null {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

interface PaymentPageProps {
  params: Promise<{ orderId: string }>;
}

export default function PaymentPage({ params }: PaymentPageProps) {
  const router = useRouter();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();

  const [orderId, setOrderId] = useState<number | null>(null);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [checkStatusMsg, setCheckStatusMsg] = useState<string | null>(null);
  const [currentOrderStatus, setCurrentOrderStatus] = useState<OrderStatus | null>(null);
  const [currentPaymentStatus, setCurrentPaymentStatus] = useState<PaymentStatus | undefined>(
    undefined
  );

  // Resolve dynamic params
  useEffect(() => {
    let active = true;
    params.then((p) => {
      if (!active) return;
      const id = parseInt(p.orderId, 10);
      if (isNaN(id)) {
        setFetchError('ID pesanan tidak valid.');
        setIsLoading(false);
      } else {
        setOrderId(id);
      }
    });
    return () => {
      active = false;
    };
  }, [params]);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  // Fetch order detail
  const loadOrder = useCallback((targetOrderId: number, userToken: string) => {
    paymentService
      .getOrderDetail(targetOrderId, userToken)
      .then((res) => {
        if (res.success && res.data) {
          setOrder(res.data);
          setCurrentOrderStatus(res.data.status);
          setCurrentPaymentStatus(res.data.payment?.status);
          const tl = computeTimeLeft(res.data.payment?.expires_at ?? res.data.expires_at);
          setTimeLeft(tl);
        } else {
          setFetchError(res.error || 'Gagal memuat data pesanan.');
        }
        setIsLoading(false);
      })
      .catch(() => {
        setFetchError('Terjadi kesalahan saat memuat data pesanan.');
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!orderId || !token) return;

    let active = true;
    paymentService
      .getOrderDetail(orderId, token)
      .then((res) => {
        if (!active) return;
        if (res.success && res.data) {
          setOrder(res.data);
          setCurrentOrderStatus(res.data.status);
          setCurrentPaymentStatus(res.data.payment?.status);
          const tl = computeTimeLeft(res.data.payment?.expires_at ?? res.data.expires_at);
          setTimeLeft(tl);
        } else {
          setFetchError(res.error || 'Gagal memuat data pesanan.');
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setFetchError('Terjadi kesalahan saat memuat data pesanan.');
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, token]);

  // Countdown timer tick
  useEffect(() => {
    if (!order) return;
    const expiresAt = order.payment?.expires_at ?? order.expires_at;
    if (!expiresAt) return;
    if (currentOrderStatus === 'paid' || currentPaymentStatus === 'paid') return;

    const interval = setInterval(() => {
      const tl = computeTimeLeft(expiresAt);
      setTimeLeft(tl);
    }, 1000);

    return () => clearInterval(interval);
  }, [order, currentOrderStatus, currentPaymentStatus]);

  // Check payment status (polling manual)
  const handleCheckStatus = useCallback(() => {
    if (!order?.order_number) return;
    setIsCheckingStatus(true);
    setCheckStatusMsg(null);

    paymentService
      .checkPaymentStatus(order.order_number)
      .then((res) => {
        setIsCheckingStatus(false);
        if (res.success && res.data) {
          const { order_status, payment } = res.data;
          setCurrentOrderStatus(order_status);
          setCurrentPaymentStatus(payment?.status);
          if (payment) {
            setOrder((current) => current?.payment
              ? {
                  ...current,
                  payment: {
                    ...current.payment,
                    va_number: payment.va_number || current.payment.va_number,
                    qr_string: payment.qr_image_url || payment.qr_string || current.payment.qr_string,
                    is_sandbox: payment.is_sandbox ?? current.payment.is_sandbox,
                  },
                }
              : current);
          }

          if (order_status === 'paid' || payment?.status === 'paid') {
            setCheckStatusMsg('✅ Pembayaran Anda telah dikonfirmasi! Halaman akan diperbarui...');
            // Refresh full order after a moment
            if (orderId && token) {
              setTimeout(() => {
                loadOrder(orderId, token);
              }, 1500);
            }
          } else if (order_status === 'batal' || payment?.status === 'failed') {
            setCheckStatusMsg('❌ Pembayaran gagal atau pesanan telah dibatalkan.');
          } else {
            setCheckStatusMsg(
              '⏳ Pembayaran belum terkonfirmasi. Pastikan Anda telah menyelesaikan transaksi.'
            );
          }
        } else {
          setCheckStatusMsg('Gagal memeriksa status. Silakan coba lagi.');
        }
      })
      .catch(() => {
        setIsCheckingStatus(false);
        setCheckStatusMsg('Terjadi kesalahan saat memeriksa status pembayaran.');
      });
  }, [order, orderId, token, loadOrder]);

  // ─── Loading State ─────────────────────────────────────────────────────────
  if (authLoading || (isLoading && !fetchError)) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-[#1677FF] animate-spin" />
          <p className="text-sm text-[#64748B]">Memuat data pembayaran...</p>
        </div>
      </div>
    );
  }

  // ─── Error State ────────────────────────────────────────────────────────────
  if (fetchError || !order) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <h2 className="text-base font-bold text-[#0F172A] mb-2">Pesanan Tidak Ditemukan</h2>
          <p className="text-sm text-[#64748B] mb-6">
            {fetchError || 'Data pesanan tidak dapat dimuat. Pastikan ID pesanan benar.'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677FF] text-white text-sm font-bold hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const isPending =
    (currentOrderStatus === 'belum_bayar' || currentOrderStatus === 'menunggu_verifikasi') &&
    currentPaymentStatus !== 'paid';
  const isPaid = currentOrderStatus === 'paid' || currentPaymentStatus === 'paid';
  const isCancelled = currentOrderStatus === 'batal' || currentPaymentStatus === 'failed';
  const paymentSimulatorForm = order.payment ? getPaymentSimulatorForm(order.payment) : null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Navigation */}
      <div className="bg-white border-b border-[#E2E8F0] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-[#64748B] hover:text-[#0F172A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Kembali ke Beranda</span>
            <span className="sm:hidden">Beranda</span>
          </Link>
          <h1 className="text-sm font-bold text-[#0F172A]">Detail Pembayaran</h1>
          <div className="flex items-center gap-1 text-[11px] text-[#64748B]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden sm:inline">Transaksi Aman</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Status Banner */}
        <PaymentStatusBanner
          orderStatus={currentOrderStatus ?? order.status}
          paymentStatus={currentPaymentStatus}
          expiresAt={order.payment?.expires_at ?? order.expires_at}
          timeLeft={timeLeft}
        />

        {/* Check Status Feedback */}
        {checkStatusMsg && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-medium border ${
              checkStatusMsg.startsWith('✅')
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : checkStatusMsg.startsWith('❌')
                  ? 'bg-red-50 border-red-200 text-red-800'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {checkStatusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left: Payment Instructions (wider) */}
          <div className="lg:col-span-3 space-y-4">
            {/* Payment method card — only show when pending */}
            {order.payment && isPending && (
              <PaymentMethodCard payment={order.payment} onPaymentResult={handleCheckStatus} />
            )}

            {order.payment && isPending && order.payment.is_sandbox && paymentSimulatorForm && (
              <button
                type="button"
                onClick={() => submitSimulatorForm(paymentSimulatorForm)}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
              >
                <ExternalLink className="h-4 w-4" />
                Lakukan Pembayaran (Simulasi)
              </button>
            )}

            {/* Paid state */}
            {isPaid && (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-7 h-7 text-emerald-600" />
                </div>
                <h3 className="font-bold text-[#0F172A]">Pembayaran Diterima</h3>
                <p className="text-sm text-[#64748B]">
                  Terima kasih! Pesanan Anda sedang diproses oleh tim Masga Printing.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677FF] text-white text-sm font-bold hover:bg-blue-700 transition-colors"
                >
                  Belanja Lagi
                </Link>
              </div>
            )}

            {/* Cancelled state */}
            {isCancelled && (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-7 h-7 text-red-500" />
                </div>
                <h3 className="font-bold text-[#0F172A]">Pesanan Dibatalkan</h3>
                <p className="text-sm text-[#64748B]">
                  Pesanan ini tidak dapat diproses. Anda dapat membuat pesanan baru kapan saja.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1677FF] text-white text-sm font-bold hover:bg-blue-700 transition-colors"
                >
                  Belanja Lagi
                </Link>
              </div>
            )}

            {/* Cek Status Button — only for pending */}
            {isPending && (
              <CheckPaymentButton
                isChecking={isCheckingStatus}
                onCheck={handleCheckStatus}
              />
            )}

            {/* Note */}
            {order.note && (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5">
                <p className="text-xs font-bold text-[#64748B] uppercase tracking-wide mb-1.5">
                  Catatan Pesanan
                </p>
                <p className="text-sm text-[#0F172A]">{order.note}</p>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="lg:col-span-2">
            <OrderSummaryCard order={order} />
          </div>
        </div>

        {/* Footer Security Note */}
        <div className="flex items-center justify-center gap-2 py-4 text-[11px] text-[#64748B]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Pembayaran diproses secara aman oleh Midtrans &mdash; mitra resmi Bank Indonesia</span>
        </div>
      </div>
    </div>
  );
}

