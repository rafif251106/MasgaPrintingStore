'use client';

import React from 'react';
import { Clock, AlertTriangle, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { OrderStatus, PaymentStatus } from '@/types/payment';

interface PaymentStatusBannerProps {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus | undefined;
  expiresAt: string | null | undefined;
  timeLeft: { hours: number; minutes: number; seconds: number } | null;
}

function getStatusConfig(orderStatus: OrderStatus, paymentStatus: PaymentStatus | undefined) {
  if (orderStatus === 'paid' || paymentStatus === 'paid') {
    return {
      icon: CheckCircle2,
      label: 'Pembayaran Berhasil',
      description: 'Pesanan Anda telah dibayar dan sedang diproses oleh tim kami.',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200',
      iconColor: 'text-emerald-600',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
      textColor: 'text-emerald-900',
      descColor: 'text-emerald-700',
    };
  }

  if (orderStatus === 'batal' || paymentStatus === 'failed') {
    return {
      icon: XCircle,
      label: 'Pembayaran Gagal / Dibatalkan',
      description: 'Pesanan ini telah dibatalkan atau waktu pembayaran telah habis.',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      iconColor: 'text-red-600',
      badgeBg: 'bg-red-100',
      badgeText: 'text-red-800',
      textColor: 'text-red-900',
      descColor: 'text-red-700',
    };
  }

  if (orderStatus === 'menunggu_verifikasi') {
    return {
      icon: Loader2,
      label: 'Menunggu Verifikasi',
      description: 'Pembayaran Anda sedang diverifikasi oleh sistem. Proses ini biasanya berlangsung beberapa menit.',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200',
      iconColor: 'text-amber-600',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
      textColor: 'text-amber-900',
      descColor: 'text-amber-700',
    };
  }

  // belum_bayar / pending
  return {
    icon: AlertTriangle,
    label: 'Menunggu Pembayaran',
    description: 'Selesaikan pembayaran sebelum batas waktu untuk memproses pesanan Anda.',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    iconColor: 'text-blue-600',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
    textColor: 'text-blue-900',
    descColor: 'text-blue-700',
  };
}

export const PaymentStatusBanner: React.FC<PaymentStatusBannerProps> = ({
  orderStatus,
  paymentStatus,
  timeLeft,
}) => {
  const config = getStatusConfig(orderStatus, paymentStatus);
  const StatusIcon = config.icon;
  const isPending = orderStatus === 'belum_bayar' && paymentStatus !== 'paid';
  const isExpired = !timeLeft && isPending;

  return (
    <div
      className={`rounded-2xl border p-5 ${config.bgColor} ${config.borderColor} flex items-start gap-4`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${config.badgeBg}`}
      >
        <StatusIcon
          className={`w-5 h-5 ${config.iconColor} ${orderStatus === 'menunggu_verifikasi' ? 'animate-spin' : ''}`}
        />
      </div>

      <div className="flex-1 min-w-0">
        <h2 className={`font-bold text-sm ${config.textColor}`}>{config.label}</h2>
        <p className={`text-xs mt-0.5 ${config.descColor}`}>
          {isExpired
            ? 'Batas waktu pembayaran telah habis. Pesanan akan segera dibatalkan.'
            : config.description}
        </p>

        {isPending && timeLeft && !isExpired && (
          <div className="mt-3 flex items-center gap-2">
            <Clock className={`w-4 h-4 ${config.iconColor}`} />
            <span className={`text-xs font-medium ${config.textColor}`}>Batas Waktu:</span>
            <div className="flex items-center gap-1">
              {[
                { val: timeLeft.hours, label: 'Jam' },
                { val: timeLeft.minutes, label: 'Menit' },
                { val: timeLeft.seconds, label: 'Detik' },
              ].map(({ val, label }, idx) => (
                <React.Fragment key={label}>
                  {idx > 0 && (
                    <span className={`text-xs font-bold ${config.iconColor}`}>:</span>
                  )}
                  <div className={`flex flex-col items-center px-2 py-1 rounded-lg ${config.badgeBg}`}>
                    <span className={`text-sm font-black tabular-nums ${config.textColor}`}>
                      {String(val).padStart(2, '0')}
                    </span>
                    <span className={`text-[9px] ${config.descColor}`}>{label}</span>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

