'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Script from 'next/script';
import { Loader2, ShieldCheck } from 'lucide-react';

declare global {
  interface Window {
    snap?: {
      embed: (
        token: string,
        options?: {
          embedId: string;
          language?: 'id' | 'en';
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

interface SnapPaymentButtonProps {
  token?: string | null;
  clientKey?: string | null;
  isSandbox?: boolean;
  label: string;
  onPaymentResult?: () => void;
}

export function SnapPaymentButton({
  token,
  clientKey,
  isSandbox = true,
  label,
  onPaymentResult,
}: SnapPaymentButtonProps) {
  const [snapReady, setSnapReady] = useState(false);
  const [error, setError] = useState('');
  const embedded = useRef(false);
  const reactId = useId();
  const embedId = `midtrans-snap-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const snapHost = isSandbox ? 'https://app.sandbox.midtrans.com' : 'https://app.midtrans.com';

  useEffect(() => {
    if (!token || !clientKey || !snapReady || embedded.current) return;
    if (!window.snap) {
      queueMicrotask(() => setError('Halaman pembayaran belum siap. Coba beberapa saat lagi.'));
      return;
    }

    embedded.current = true;
    queueMicrotask(() => setError(''));
    try {
      window.snap.embed(token, {
        embedId,
        language: 'id',
        onSuccess: () => onPaymentResult?.(),
        onPending: () => onPaymentResult?.(),
        onError: () => {
          setError('Pembayaran belum dapat diproses. Silakan coba lagi.');
          onPaymentResult?.();
        },
      });
    } catch {
      embedded.current = false;
      queueMicrotask(() => setError('Widget pembayaran Midtrans gagal ditampilkan. Coba muat ulang halaman.'));
    }
  }, [clientKey, embedId, onPaymentResult, snapReady, token]);

  if (!token || !clientKey) {
    return (
      <p role="status" className="rounded-xl bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
        Instruksi pembayaran belum tersedia. Periksa konfigurasi Midtrans di backend.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Script
        id="midtrans-snap"
        src={`${snapHost}/snap/snap.js`}
        data-client-key={clientKey}
        strategy="afterInteractive"
        onReady={() => setSnapReady(true)}
        onError={() => setError('SDK pembayaran Midtrans gagal dimuat.')}
      />
      <div className="flex min-h-9 items-center gap-2 text-xs font-medium text-slate-600">
        {snapReady ? <ShieldCheck className="h-4 w-4 text-emerald-600" /> : <Loader2 className="h-4 w-4 animate-spin text-[#1677FF]" />}
        {snapReady ? label : 'Menyiapkan instruksi pembayaran...'}
      </div>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
      <div id={embedId} className="min-h-[560px] w-full overflow-x-auto rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
