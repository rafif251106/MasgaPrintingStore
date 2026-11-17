'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Check, ChevronLeft, ChevronRight, LoaderCircle, PackageCheck, Search, Truck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { orderHistoryService } from '@/services/orderHistoryService';
import type { OrderHistoryOrder, OrderHistoryPage, OrderStatus } from '@/types/orderHistory';

const STATUS_LABELS: Record<OrderStatus, string> = {
  belum_bayar: 'Belum dibayar',
  menunggu_verifikasi: 'Menunggu verifikasi',
  paid: 'Dibayar',
  dikemas: 'Dikemas',
  dikirim: 'Dikirim',
  selesai: 'Selesai',
  batal: 'Dibatalkan',
  dibatalkan: 'Dibatalkan',
};

const NEXT_STATUS: Partial<Record<OrderStatus, 'dikemas' | 'dikirim' | 'selesai'>> = {
  paid: 'dikemas',
  dikemas: 'dikirim',
  dikirim: 'selesai',
};

function formatCurrency(value: number | string): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<OrderHistoryPage | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    const response = await orderHistoryService.listAdmin({ page: pageNumber, per_page: 10, search }, token);
    if (response.success && response.data) setOrders(response.data);
    else setError(response.error || 'Daftar pesanan tidak dapat dimuat.');
    setLoading(false);
  }, [pageNumber, search, token]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    orderHistoryService
      .listAdmin({ page: pageNumber, per_page: 10, search }, token)
      .then((response) => {
        if (!active) return;
        if (response.success && response.data) setOrders(response.data);
        else setError(response.error || 'Daftar pesanan tidak dapat dimuat.');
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
  }, [pageNumber, search, token]);

  const updateStatus = async (order: OrderHistoryOrder) => {
    if (!token) return;
    const nextStatus = NEXT_STATUS[order.status];
    if (!nextStatus) return;
    setBusyOrderId(order.id);
    setError(null);
    setSuccess(null);
    const response = await orderHistoryService.updateAdminStatus(order.id, nextStatus, token);
    if (response.success) {
      setSuccess(`Pesanan ${order.order_number} diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`);
      await loadOrders();
    } else {
      setError(response.error || 'Status pesanan gagal diperbarui.');
    }
    setBusyOrderId(null);
  };

  const applySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPageNumber(1);
    setSearch(searchInput.trim());
  };

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1677FF]">Manajemen Toko</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#0F172A]">Pesanan Masuk</h1>
          <p className="mt-1 text-sm text-[#64748B]">Perbarui tahap pengerjaan. Setiap perubahan tersimpan pada riwayat pesanan pelanggan.</p>
        </div>
        {orders && <span className="text-xs text-[#64748B]">{orders.total} pesanan</span>}
      </div>

      <form onSubmit={applySearch} className="relative mb-5 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Cari nomor, nama, atau email pembeli" className="w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#1677FF]" />
      </form>

      {error && <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"><AlertCircle className="h-4 w-4 shrink-0" />{error}</div>}
      {success && <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"><Check className="h-4 w-4 shrink-0" />{success}</div>}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white py-16 text-sm text-[#64748B]"><LoaderCircle className="h-4 w-4 animate-spin" /> Memuat pesanan…</div>
      ) : orders?.data.length ? (
        <div className="space-y-4">
          {orders.data.map((order) => {
            const nextStatus = NEXT_STATUS[order.status];
            return (
              <article key={order.id} className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-[#0F172A]">{order.order_number}</h2>
                      <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11px] font-bold text-[#334155]">{STATUS_LABELS[order.status]}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{order.user?.name ?? 'Pembeli'} · {order.user?.email ?? ''} · {formatDate(order.created_at)}</p>
                  </div>
                  <p className="font-extrabold text-[#0F172A]">{formatCurrency(order.grand_total)}</p>
                </div>

                <div className="mt-4 grid gap-4 border-t border-[#F1F5F9] pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <p className="text-xs font-bold text-[#334155]">{order.items?.length ?? 0} produk</p>
                    <ul className="mt-1 space-y-1 text-xs text-[#64748B]">
                      {order.items?.slice(0, 3).map((item) => <li key={item.id}>{item.product_name} · {item.size_label} × {item.quantity}</li>)}
                    </ul>
                    {order.shipment && <p className="mt-2 text-xs text-[#64748B]">{order.shipment.courier.toUpperCase()} {order.shipment.service}{order.shipment.tracking_number ? ` · Resi ${order.shipment.tracking_number}` : ''}</p>}
                    {order.status_logs?.[0] && <p className="mt-2 text-[11px] text-[#94A3B8]">Log terakhir: {order.status_logs[0].note || STATUS_LABELS[order.status_logs[0].new_status]}</p>}
                  </div>
                  {nextStatus && (
                    <button type="button" disabled={busyOrderId === order.id} onClick={() => void updateStatus(order)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1677FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F6AF0] disabled:opacity-60">
                      {busyOrderId === order.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : nextStatus === 'dikirim' ? <Truck className="h-4 w-4" /> : <PackageCheck className="h-4 w-4" />}
                      {nextStatus === 'dikemas' ? 'Mulai dikemas' : nextStatus === 'dikirim' ? 'Tandai dikirim' : 'Selesaikan pesanan'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-[#64748B]">Halaman {orders.current_page} dari {orders.last_page}</p>
            <div className="flex gap-2">
              <button type="button" disabled={orders.current_page <= 1} onClick={() => setPageNumber((current) => current - 1)} className="rounded-lg border border-[#CBD5E1] p-2 disabled:opacity-40" aria-label="Halaman sebelumnya"><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" disabled={orders.current_page >= orders.last_page} onClick={() => setPageNumber((current) => current + 1)} className="rounded-lg border border-[#CBD5E1] p-2 disabled:opacity-40" aria-label="Halaman berikutnya"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white py-16 text-center text-sm text-[#64748B]">Belum ada pesanan yang cocok.</div>
      )}
    </main>
  );
}
