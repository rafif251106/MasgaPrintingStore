'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Mail, RefreshCw, RotateCw, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminEmailService, type AdminEmailLog } from '@/services/adminEmailService';
import { orderHistoryService } from '@/services/orderHistoryService';
import type { OrderHistoryOrder } from '@/types/orderHistory';

const fieldClass = 'w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15';
const date = (value: string | null) => value ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';

export default function AdminEmailPage() {
  const router = useRouter();
  const { token, isAuthenticated, isAdmin, isLoading } = useAuth();
  const [logs, setLogs] = useState<AdminEmailLog[]>([]);
  const [orders, setOrders] = useState<OrderHistoryOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState<{ total_emails: number; sent: number; pending: number; failed: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [retrying, setRetrying] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [recipientQuery, setRecipientQuery] = useState('');
  const [logQuery, setLogQuery] = useState('');
  const [logStatus, setLogStatus] = useState('all');
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  useEffect(() => { if (!isLoading && (!isAuthenticated || !isAdmin)) router.replace('/officemsga/login'); }, [isLoading, isAuthenticated, isAdmin, router]);
  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true); setError('');
    const [listResponse, statsResponse, orderResponse] = await Promise.all([
      adminEmailService.list(token), adminEmailService.stats(token),
      orderHistoryService.listAdmin({ page: 1, per_page: 100 }, token),
    ]);
    if (listResponse.success && listResponse.data) setLogs(listResponse.data.data);
    else setError(listResponse.error || 'Riwayat email gagal dimuat.');
    if (statsResponse.success && statsResponse.data) setStats(statsResponse.data.email);
    if (orderResponse.success && orderResponse.data) {
      const customers = orderResponse.data.data.filter((order) => order.user?.email);
      setOrders(customers);
      setSelectedOrderId((current) => current || String(customers[0]?.id || ''));
    }
    setLoading(false);
  }, [token]);
  useEffect(() => { if (isAuthenticated && isAdmin) void Promise.resolve().then(load); }, [isAuthenticated, isAdmin, load]);

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token || !selectedOrderId) return;
    setSending(true); setError(''); setNotice('');
    const result = await adminEmailService.send(Number(selectedOrderId), subject.trim(), message.trim(), token);
    if (result.success) {
      setSubject(''); setMessage(''); setNotice('Email masuk ke antrean pengiriman.');
      await load();
    } else setError(result.error || 'Email gagal dikirim.');
    setSending(false);
  };

  const resend = async (log: AdminEmailLog) => {
    if (!token) return;
    setRetrying(log.id); setError(''); setNotice('');
    const result = await adminEmailService.resend(log.id, token);
    if (result.success) { setNotice('Email masuk kembali ke antrean pengiriman.'); await load(); }
    else setError(result.error || 'Email gagal dikirim ulang.');
    setRetrying(null);
  };

  if (isLoading || !isAuthenticated || !isAdmin) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" /></div>;
  const selectedOrder = orders.find((order) => String(order.id) === selectedOrderId);
  const filteredLogs = logs.filter((log) => (logStatus === 'all' || log.status === logStatus) && `${log.title} ${log.user?.name || ''} ${log.user?.email || ''} ${log.order?.order_number || ''}`.toLowerCase().includes(logQuery.toLowerCase()));
  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedLogs = filteredLogs.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return <main className="mx-auto min-w-0 w-full max-w-7xl space-y-5 overflow-x-hidden p-4 sm:p-6 lg:p-8">
    <header className="flex items-end justify-between gap-3"><div><h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">Email pelanggan</h1><p className="mt-1 text-sm text-[#64748B]">Kirim pesan terkait pesanan dan pantau status pengiriman.</p></div><button type="button" onClick={() => void load()} aria-label="Muat ulang email dan pesanan" className="rounded-lg border border-[#CBD5E1] p-2.5 text-[#475569] hover:bg-white"><RefreshCw className="h-4 w-4" /></button></header>
    <div className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#475569]">Atur email otomatis di <a className="font-medium text-[#1677FF] hover:underline" href="/officemsga/pengaturan-toko">Pengaturan toko</a>.</div>
    {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
    {notice && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

    <section className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)]">
      <form onSubmit={send} className="min-w-0 space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex items-center gap-2"><span className="rounded-lg bg-blue-50 p-2 text-[#1677FF]"><Mail className="h-4 w-4" /></span><div><h2 className="text-sm font-semibold text-[#0F172A]">Tulis email</h2><p className="mt-0.5 text-xs text-[#64748B]">Pesan dikirim atas nama Masga Printing.</p></div></div>
        <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Pesanan pelanggan<input required list="customer-order-suggestions" value={recipientQuery || (selectedOrder ? `${selectedOrder.order_number} · ${selectedOrder.user?.email}` : '')} onChange={(event) => { const value = event.target.value; setRecipientQuery(value); const match = orders.find((order) => `${order.order_number} · ${order.user?.email}` === value); setSelectedOrderId(match ? String(match.id) : ''); }} className={fieldClass} placeholder="Ketik nomor pesanan atau email" /><datalist id="customer-order-suggestions">{orders.map((order) => <option key={order.id} value={`${order.order_number} · ${order.user?.email}`} />)}</datalist></label>
        {selectedOrder?.user?.email && <p className="-mt-2 text-xs text-[#64748B]">Penerima: {selectedOrder.user.email}</p>}
        <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Subjek<input required maxLength={120} value={subject} onChange={(event) => setSubject(event.target.value)} className={fieldClass} placeholder="Informasi pesanan Anda" /></label>
        <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Pesan<textarea required maxLength={5000} rows={6} value={message} onChange={(event) => setMessage(event.target.value)} className={`${fieldClass} resize-y`} placeholder="Tulis informasi untuk pelanggan…" /></label>
        <div className="flex items-center justify-between gap-3"><span className="text-[11px] text-[#94A3B8]">{message.length}/5000</span><button disabled={sending || !selectedOrderId || !orders.length} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-4 text-sm font-medium text-white hover:bg-[#0F6AF0] disabled:cursor-not-allowed disabled:opacity-50">{sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Kirim email</button></div>
        {!orders.length && !loading && <p className="text-xs text-amber-700">Belum ada pesanan dengan alamat email pelanggan.</p>}
      </form>

      <div className="min-w-0 space-y-4">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[
          ['Total email', stats?.total_emails], ['Terkirim', stats?.sent], ['Dalam antrean', stats?.pending], ['Gagal', stats?.failed],
        ].map(([label, value]) => <article key={label} className="rounded-xl border border-[#E2E8F0] bg-white p-4"><p className="text-xs text-[#64748B]">{label}</p><p className="mt-2 text-xl font-semibold text-[#0F172A]">{value ?? '—'}</p></article>)}</section>
        <section className="min-w-0 max-w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <div className="border-b border-[#E2E8F0] px-4 py-3 sm:px-5"><h2 className="text-sm font-semibold text-[#0F172A]">Riwayat email</h2></div>
          <div className="grid gap-2 border-b border-[#E2E8F0] p-3 sm:grid-cols-[1fr_10rem]"><input value={logQuery} onChange={(event) => { setLogQuery(event.target.value); setPage(1); }} placeholder="Cari penerima atau pesanan" className={fieldClass} /><select value={logStatus} onChange={(event) => { setLogStatus(event.target.value); setPage(1); }} className={fieldClass}><option value="all">Semua status</option><option value="sent">Terkirim</option><option value="pending">Menunggu</option><option value="failed">Gagal</option></select></div>
          {loading ? <div className="flex justify-center p-10"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" /></div> : paginatedLogs.length === 0 ? <div className="p-8 text-center"><Mail className="mx-auto h-6 w-6 text-[#94A3B8]" /><p className="mt-2 text-sm font-medium text-[#334155]">Tidak ada email yang cocok</p></div> : <div className="space-y-3 p-3 sm:p-4">
            <div className="space-y-3">
              {paginatedLogs.map((log) => (
                <article key={log.id} className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className={`shrink-0 rounded-lg p-2 ${log.status === 'sent' ? 'bg-emerald-50 text-emerald-700' : log.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                      {log.status === 'sent' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-sm font-medium text-[#0F172A]">{log.title.replace(/^\[Pesan Admin\] /, '')}</h3>
                      <p className="mt-0.5 break-all text-xs text-[#64748B]">{log.user?.name || 'Pelanggan'}{log.user?.email ? ` · ${log.user.email}` : ''}</p>
                      <p className="mt-0.5 break-words text-xs text-[#64748B]">{log.order?.order_number || 'Tanpa nomor pesanan'}</p>
                      <p className="mt-1.5 text-xs text-[#94A3B8]">{date(log.created_at)} · {log.status === 'sent' ? 'Terkirim' : log.status === 'failed' ? 'Gagal' : 'Menunggu'}</p>
                    </div>
                  </div>
                  {log.status !== 'sent' && (
                    <button type="button" disabled={retrying === log.id} onClick={() => void resend(log)} className="inline-flex min-h-9 items-center justify-center gap-2 self-start rounded-lg border border-[#CBD5E1] px-3 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-50 sm:self-center">
                      {retrying === log.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RotateCw className="h-3.5 w-3.5" />}
                      Kirim ulang
                    </button>
                  )}
                </article>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-3">
              <button type="button" aria-label="Halaman sebelumnya" disabled={currentPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 text-xs font-medium text-[#334155] disabled:opacity-40 hover:bg-slate-50">
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>
              <span className="text-xs text-[#64748B]">Halaman {currentPage} dari {totalPages} ({filteredLogs.length} email)</span>
              <button type="button" aria-label="Halaman berikutnya" disabled={currentPage >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#CBD5E1] px-3 text-xs font-medium text-[#334155] disabled:opacity-40 hover:bg-slate-50">
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>}
        </section>
      </div>
    </section>
  </main>;
}
