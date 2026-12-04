'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Clock3, PackageCheck, Search, Truck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { orderHistoryService } from '@/services/orderHistoryService';
import type { OrderHistoryOrder, OrderHistoryPage, OrderStatus } from '@/types/orderHistory';

const STATUS_OPTIONS: { value: OrderStatus | ''; label: string }[] = [
  { value: '', label: 'Semua status' },
  { value: 'belum_bayar', label: 'Belum dibayar' },
  { value: 'menunggu_verifikasi', label: 'Menunggu verifikasi' },
  { value: 'paid', label: 'Dibayar' },
  { value: 'dikemas', label: 'Dikemas' },
  { value: 'dikirim', label: 'Dikirim' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'batal', label: 'Dibatalkan' },
  { value: 'dibatalkan', label: 'Dibatalkan' },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  belum_bayar: 'Belum dibayar',
  menunggu_verifikasi: 'Menunggu verifikasi',
  paid: 'Dibayar',
  dikemas: 'Sedang dikemas',
  dikirim: 'Dalam pengiriman',
  selesai: 'Selesai',
  batal: 'Dibatalkan',
  dibatalkan: 'Dibatalkan',
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  belum_bayar: 'bg-amber-50 text-amber-700',
  menunggu_verifikasi: 'bg-amber-50 text-amber-700',
  paid: 'bg-blue-50 text-blue-700',
  dikemas: 'bg-indigo-50 text-indigo-700',
  dikirim: 'bg-violet-50 text-violet-700',
  selesai: 'bg-emerald-50 text-emerald-700',
  batal: 'bg-red-50 text-red-700',
  dibatalkan: 'bg-red-50 text-red-700',
};

function formatCurrency(value: number | string): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function OrderCard({ order }: { order: OrderHistoryOrder }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-[#0F172A]">{order.order_number}</h3>
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${STATUS_STYLES[order.status]}`}>
              {STATUS_LABELS[order.status]}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
            <Clock3 className="h-3.5 w-3.5" />
            Dibuat {formatDate(order.created_at)}
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-[#64748B]">Total pesanan</p>
          <p className="mt-0.5 font-extrabold text-[#0F172A]">{formatCurrency(order.grand_total)}</p>
        </div>
      </div>

      <div className="border-t border-[#F1F5F9] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#334155]">
            {order.items?.length ?? 0} produk
            {order.items?.[0] ? ` · ${order.items[0].product_name}` : ''}
            {(order.items?.length ?? 0) > 1 ? ` dan ${order.items.length - 1} produk lainnya` : ''}
          </p>
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1183BA] hover:text-[#0F73A5]"
          >
            {expanded ? 'Tutup detail' : 'Lihat detail'}
            <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {expanded && (
          <div className="mt-4 grid gap-5 border-t border-[#F1F5F9] pt-4 md:grid-cols-2">
            <div>
              <h4 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#64748B]">
                <PackageCheck className="h-4 w-4" /> Rincian produk
              </h4>
              <ul className="space-y-3">
                {order.items?.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 text-xs">
                    <span className="text-[#334155]">
                      {item.product_name} · {item.size_label} × {item.quantity}
                    </span>
                    <span className="shrink-0 font-semibold text-[#0F172A]">{formatCurrency(item.subtotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-1 border-t border-[#F1F5F9] pt-3 text-xs text-[#64748B]">
                <p className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></p>
                {Number(order.discount_total) > 0 && (
                  <p className="flex justify-between"><span>Diskon</span><span>−{formatCurrency(order.discount_total)}</span></p>
                )}
                <p className="flex justify-between"><span>Ongkos kirim</span><span>{formatCurrency(order.shipping_cost)}</span></p>
              </div>
            </div>

            <div className="space-y-5">
              {order.shipment && (
                <div>
                  <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#64748B]">
                    <Truck className="h-4 w-4" /> Pengiriman
                  </h4>
                  <p className="text-xs leading-5 text-[#334155]">
                    {order.shipment.recipient_name}<br />
                    {order.shipment.shipping_address}, {order.shipment.city}, {order.shipment.province} {order.shipment.postal_code}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {order.shipment.courier.toUpperCase()} {order.shipment.service}
                    {order.shipment.tracking_number ? ` · Resi ${order.shipment.tracking_number}` : ''}
                  </p>
                  {order.shipment.tracking_url && (
                    <a className="mt-1 inline-block text-xs font-semibold text-[#1183BA] hover:underline" href={order.shipment.tracking_url} target="_blank" rel="noreferrer">
                      Lacak pengiriman
                    </a>
                  )}
                </div>
              )}

              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#64748B]">Riwayat status</h4>
                {order.status_logs?.length ? (
                  <ol className="space-y-3">
                    {order.status_logs.map((log) => (
                      <li key={log.id} className="border-l-2 border-[#C5E8FF] pl-3">
                        <p className="text-xs font-semibold text-[#0F172A]">{STATUS_LABELS[log.new_status]}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {formatDate(log.created_at)} · {log.changed_by_type}
                        </p>
                        {log.note && <p className="mt-0.5 text-xs text-[#475569]">{log.note}</p>}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-xs text-[#64748B]">Belum ada catatan status.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export default function OrderHistorySection() {
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const [page, setPage] = useState<OrderHistoryPage | null>(null);
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    const response = await orderHistoryService.list({
      page: pageNumber,
      per_page: 5,
      status: status || undefined,
      search,
    }, token);
    if (response.success && response.data) setPage(response.data);
    else setError(response.error || 'Riwayat pesanan gagal dimuat.');
    setLoading(false);
  }, [pageNumber, search, status, token]);

  useEffect(() => {
    if (authLoading || !isAuthenticated || !token) return;
    let active = true;

    orderHistoryService
      .list(
        {
          page: pageNumber,
          per_page: 5,
          status: status || undefined,
          search,
        },
        token
      )
      .then((response) => {
        if (!active) return;
        if (response.success && response.data) setPage(response.data);
        else setError(response.error || 'Riwayat pesanan gagal dimuat.');
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Riwayat pesanan gagal dimuat.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, pageNumber, search, status, token]);

  const applySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPageNumber(1);
    setSearch(searchInput.trim());
  };

  return (
    <section id="riwayat" className="scroll-mt-24 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[28px] border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#1183BA]">Akun Saya</span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F172A]">Riwayat Pesanan</h2>
            <p className="mt-1 text-sm text-[#64748B]">Pantau pembayaran, proses cetak, dan pengiriman pesanan Anda.</p>
          </div>
          {page && <p className="text-xs font-medium text-[#64748B]">{page.total} pesanan</p>}
        </div>

        {authLoading ? (
          <p className="py-10 text-center text-sm text-[#64748B]">Memeriksa sesi akun…</p>
        ) : !isAuthenticated ? (
          <div className="rounded-2xl bg-[#F8FAFC] px-5 py-10 text-center">
            <p className="font-semibold text-[#0F172A]">Masuk untuk melihat riwayat pesanan</p>
            <p className="mt-1 text-sm text-[#64748B]">Pesanan yang sudah dibuat akan tampil di bagian ini.</p>
            <Link href="/login" className="mt-4 inline-flex rounded-full bg-[#1183BA] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0F73A5]">Masuk ke akun</Link>
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row">
              <form onSubmit={applySearch} className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Cari nomor pesanan"
                  className="w-full rounded-xl border border-[#CBD5E1] py-2.5 pl-9 pr-3 text-sm text-[#0F172A] outline-none focus:border-[#1183BA] focus:ring-2 focus:ring-[#1183BA]/15"
                />
              </form>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value as OrderStatus | '');
                  setPageNumber(1);
                }}
                aria-label="Filter status pesanan"
                className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#334155] outline-none focus:border-[#1183BA]"
              >
                {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>

            {error && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <span>{error}</span>
                <button type="button" onClick={() => void loadOrders()} className="font-bold underline">Coba lagi</button>
              </div>
            )}

            {loading ? (
              <div className="space-y-3" aria-label="Memuat riwayat pesanan">
                {[1, 2].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-[#F1F5F9]" />)}
              </div>
            ) : page?.data.length ? (
              <>
                <div className="space-y-4">
                  {page.data.map((order) => <OrderCard key={order.id} order={order} />)}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#F1F5F9] pt-4">
                  <p className="text-xs text-[#64748B]">Halaman {page.current_page} dari {page.last_page}</p>
                  <div className="flex gap-2">
                    <button type="button" disabled={page.current_page <= 1 || loading} onClick={() => setPageNumber((current) => current - 1)} className="rounded-lg border border-[#CBD5E1] p-2 text-[#334155] disabled:cursor-not-allowed disabled:opacity-40" aria-label="Halaman sebelumnya"><ChevronLeft className="h-4 w-4" /></button>
                    <button type="button" disabled={page.current_page >= page.last_page || loading} onClick={() => setPageNumber((current) => current + 1)} className="rounded-lg border border-[#CBD5E1] p-2 text-[#334155] disabled:cursor-not-allowed disabled:opacity-40" aria-label="Halaman berikutnya"><ChevronRight className="h-4 w-4" /></button>
                  </div>
                </div>
              </>
            ) : !error ? (
              <div className="rounded-2xl bg-[#F8FAFC] px-5 py-10 text-center">
                <PackageCheck className="mx-auto h-9 w-9 text-[#94A3B8]" />
                <p className="mt-3 font-semibold text-[#0F172A]">Belum ada pesanan</p>
                <p className="mt-1 text-sm text-[#64748B]">Pesanan baru Anda akan tersimpan dan muncul di sini.</p>
                <Link href="/#katalog" className="mt-4 inline-flex rounded-full bg-[#1183BA] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0F73A5]">Lihat katalog</Link>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
