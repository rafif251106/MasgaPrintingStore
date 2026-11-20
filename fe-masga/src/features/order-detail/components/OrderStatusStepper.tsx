'use client';

import React, { useState, useEffect } from 'react';
import {
  Check,
  Clock,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  CreditCard,
} from 'lucide-react';
import type { OrderHistoryOrder, OrderStatus } from '@/types/orderHistory';

interface OrderStatusStepperProps {
  order: OrderHistoryOrder;
}

interface StepItem {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: StepItem[] = [
  {
    id: 'dibuat',
    title: 'Pesanan Dibuat',
    description: 'Menunggu konfirmasi pembayaran',
    icon: Clock,
  },
  {
    id: 'dibayar',
    title: 'Pembayaran Diterima',
    description: 'Pesanan siap diproses percetakan',
    icon: CreditCard,
  },
  {
    id: 'dikemas',
    title: 'Sedang Dikemas',
    description: 'Pencetakan & pengemasan stiker',
    icon: Package,
  },
  {
    id: 'dikirim',
    title: 'Sedang Dikirim',
    description: 'Paket diserahkan ke kurir ekspedisi',
    icon: Truck,
  },
  {
    id: 'selesai',
    title: 'Pesanan Selesai',
    description: 'Pesanan diterima dengan baik',
    icon: CheckCircle2,
  },
];

function getActiveStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'belum_bayar':
    case 'menunggu_verifikasi':
      return 0;
    case 'paid':
      return 1;
    case 'dikemas':
      return 2;
    case 'dikirim':
      return 3;
    case 'selesai':
      return 4;
    default:
      return 0;
  }
}

function computeTimeRemaining(expiresAt?: string | null): { hours: number; minutes: number; seconds: number } | null {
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

export const OrderStatusStepper: React.FC<OrderStatusStepperProps> = ({ order }) => {
  const isCancelled = order.status === 'batal' || order.status === 'dibatalkan';
  const isUnpaid = order.status === 'belum_bayar' || order.status === 'menunggu_verifikasi';
  const currentStep = getActiveStepIndex(order.status);

  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(
    () => computeTimeRemaining(order.expires_at)
  );

  useEffect(() => {
    if (!isUnpaid || !order.expires_at) return;

    const timer = setInterval(() => {
      const remaining = computeTimeRemaining(order.expires_at);
      setTimeLeft(remaining);
      if (!remaining) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isUnpaid, order.expires_at]);

  if (isCancelled) {
    const actorLabel =
      order.cancelled_by === 'pembeli'
        ? 'Dibatalkan oleh Pelanggan'
        : order.cancelled_by === 'penjual'
        ? 'Dibatalkan oleh Penjual'
        : order.cancelled_by === 'sistem'
        ? 'Dibatalkan Otomatis oleh Sistem (Batas Waktu Habis)'
        : 'Pesanan Dibatalkan';

    return (
      <div className="bg-white rounded-3xl border border-red-200 p-5 sm:p-6 shadow-xs">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <XCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1 min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-red-700">
              {actorLabel}
            </h3>
            {order.cancellation_reason ? (
              <p className="text-xs text-red-600/90">
                Alasan: <span className="font-medium italic">&ldquo;{order.cancellation_reason}&rdquo;</span>
              </p>
            ) : (
              <p className="text-xs text-red-600/90">
                Pesanan ini telah dibatalkan dan tidak lagi diproses.
              </p>
            )}
            {order.cancelled_at && (
              <p className="text-[11px] text-[#94A3B8] pt-1">
                Waktu Pembatalan: {new Date(order.cancelled_at).toLocaleString('id-ID')}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-6">
      {/* Banner Countdown Jika Belum Bayar */}
      {isUnpaid && timeLeft && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs sm:text-sm font-bold">Menunggu Pembayaran</p>
              <p className="text-[11px] sm:text-xs text-amber-700">
                Selesaikan pembayaran sebelum batas waktu berakhir agar pesanan tidak dibatalkan otomatis.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto bg-white px-3 py-1.5 rounded-xl border border-amber-300 font-mono text-xs sm:text-sm font-black text-amber-800 shadow-2xs">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>
              {String(timeLeft.hours).padStart(2, '0')}:
              {String(timeLeft.minutes).padStart(2, '0')}:
              {String(timeLeft.seconds).padStart(2, '0')}
            </span>
          </div>
        </div>
      )}

      {/* Stepper Progres Visual */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-4">
          Status Alur Pengerjaan Pesanan
        </h3>

        <div className="relative">
          {/* Garis Penghubung Desktop */}
          <div
            className="hidden md:block absolute top-5 left-8 right-8 h-1 bg-[#E2E8F0] -z-0"
            aria-hidden="true"
          >
            <div
              className="h-full bg-[#1677FF] transition-all duration-500 ease-out"
              style={{
                width: `${(currentStep / (STEPS.length - 1)) * 100}%`,
              }}
            />
          </div>

          {/* Steps Horizontal / Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative z-10">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isPast = idx < currentStep;
              const isCurrent = idx === currentStep;

              return (
                <div
                  key={step.id}
                  className="flex md:flex-col items-center md:items-center gap-3 md:gap-2 text-left md:text-center"
                >
                  {/* Lingkaran Step */}
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold transition-all ${
                      isPast
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : isCurrent
                        ? 'bg-[#1677FF] text-white shadow-md ring-4 ring-[#1677FF]/20 animate-pulse'
                        : 'bg-[#F1F5F9] text-[#94A3B8] border border-[#CBD5E1]'
                    }`}
                  >
                    {isPast ? <Check className="w-5 h-5 stroke-[2.5]" /> : <Icon className="w-5 h-5" />}
                  </div>

                  {/* Teks Step */}
                  <div className="min-w-0">
                    <p
                      className={`text-xs sm:text-xs font-bold leading-tight ${
                        isCurrent
                          ? 'text-[#1677FF]'
                          : isPast
                          ? 'text-[#0F172A]'
                          : 'text-[#94A3B8]'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-[#64748B] mt-0.5 leading-snug line-clamp-2">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
