'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, FileText, Loader2, RefreshCw, TrendingUp } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { request } from '@/services/apiClient';

interface SalesReport {
  period: { date_from: string; date_to: string };
  summary: { total_revenue: number; total_orders: number; average_order_value: number };
  daily_sales: Array<{ date: string; orders: number; revenue: number }>;
  top_products: Array<{ product_name: string; quantity_sold: number; revenue: number }>;
}
const money = (amount: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount || 0);
const localDate = (date: Date) => { const offset = date.getTimezoneOffset(); return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10); };

export default function AdminSalesReportPage() {
  const router = useRouter(); const { token, isAuthenticated, isAdmin, isLoading } = useAuth();
  const [from, setFrom] = useState(''); const [to, setTo] = useState(''); const [today, setToday] = useState('');
  const [report, setReport] = useState<SalesReport | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { void Promise.resolve().then(() => { const now = new Date(); setToday(localDate(now)); setTo(localDate(now)); setFrom(localDate(new Date(now.getTime() - 29 * 86_400_000))); }); }, []);
  useEffect(() => { if (!isLoading && (!isAuthenticated || !isAdmin)) router.replace('/officemsga/login'); }, [isLoading, isAuthenticated, isAdmin, router]);
  const load = useCallback(async () => {
    if (!token || !from || !to) return; setLoading(true); setError('');
    const params = new URLSearchParams({ date_from: from, date_to: to });
    const result = await request<{ status: string; data: SalesReport }>(`/admin/dashboard/sales?${params}`, { cache: 'no-store' }, token);
    if (result.success && result.data) setReport(result.data.data); else setError(result.error || 'Laporan gagal dimuat.');
    setLoading(false);
  }, [from, to, token]);
  useEffect(() => { if (isAuthenticated && isAdmin) void Promise.resolve().then(load); }, [isAuthenticated, isAdmin, load]);
  if (isLoading || !isAuthenticated || !isAdmin) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" /></div>;
  const rows = report?.daily_sales ?? []; const max = Math.max(...rows.map((row) => row.revenue), 1);
  const exportExcel = () => {
    if (!report) return;
    const lines = [['Ringkasan', 'Nilai'], ['Pendapatan', String(report.summary.total_revenue)], ['Pesanan lunas', String(report.summary.total_orders)], ['Rata-rata pesanan', String(report.summary.average_order_value)], [], ['Tanggal', 'Jumlah pesanan', 'Pendapatan'], ...report.daily_sales.map((row) => [row.date, String(row.orders), String(row.revenue)]), [], ['Produk', 'Jumlah terjual', 'Pendapatan'], ...report.top_products.map((row) => [row.product_name, String(row.quantity_sold), String(row.revenue)])];
    const csv = `\uFEFF${lines.map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')}`;
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); link.download = `laporan-penjualan-${from}-${to}.csv`; link.click(); URL.revokeObjectURL(link.href);
  };
  return <main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8"><style jsx global>{`@media print { nav, aside, form, button { display: none !important; } main { max-width: none !important; padding: 0 !important; } section, article { break-inside: avoid; box-shadow: none !important; } body { background: white !important; } }`}</style>
    <header className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">Laporan penjualan</h1><p className="mt-1 text-sm text-[#64748B]">Ringkasan transaksi lunas dalam rentang tanggal.</p></div><div className="flex gap-2"><button type="button" onClick={exportExcel} disabled={!report} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#334155] disabled:opacity-50"><Download className="h-4 w-4" />Excel</button><button type="button" onClick={() => window.print()} disabled={!report} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#334155] disabled:opacity-50"><FileText className="h-4 w-4" />PDF</button></div></header>
    <form onSubmit={(event) => { event.preventDefault(); void load(); }} className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-end"><label className="flex-1 space-y-1.5 text-xs font-medium text-[#334155]">Dari<input required type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} className="block w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm" /></label><label className="flex-1 space-y-1.5 text-xs font-medium text-[#334155]">Sampai<input required type="date" value={to} min={from} max={today} onChange={(event) => setTo(event.target.value)} className="block w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm" /></label><button disabled={loading} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-4 text-sm font-medium text-white hover:bg-[#0F6AF0] disabled:opacity-50">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}Terapkan</button></form>
    {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[['Pendapatan', report ? money(report.summary.total_revenue) : '—'], ['Pesanan lunas', report?.summary.total_orders ?? '—'], ['Rata-rata pesanan', report ? money(report.summary.average_order_value) : '—']].map(([label, value]) => <article key={label} className="rounded-xl border border-[#E2E8F0] bg-white p-4"><p className="text-xs text-[#64748B]">{label}</p><p className="mt-2 text-lg font-semibold text-[#0F172A]">{value}</p></article>)}</section>
    {loading ? <div className="flex justify-center rounded-xl border border-[#E2E8F0] bg-white p-12"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" /></div> : <>
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-[#1677FF]" /><h2 className="text-sm font-semibold">Pendapatan per hari</h2></div>{rows.length ? <div className="mt-5 max-h-[440px] space-y-2 overflow-y-auto">{rows.map((row) => <div key={row.date} className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 text-xs"><span className="text-[#64748B]">{new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${row.date}T00:00:00`))}</span><div className="h-2 overflow-hidden rounded-full bg-[#F1F5F9]"><div className="h-full rounded-full bg-[#1677FF]" style={{ width: `${row.revenue ? Math.max(1, row.revenue / max * 100) : 0}%` }} /></div><span className="text-right font-medium text-[#334155]">{money(row.revenue)}</span></div>)}</div> : <p className="mt-4 text-sm text-[#64748B]">Tidak ada data untuk periode ini.</p>}</section>
      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"><div className="border-b border-[#E2E8F0] px-4 py-3"><h2 className="text-sm font-semibold">Produk terlaris</h2></div>{report?.top_products.length ? <div className="divide-y divide-[#F1F5F9]">{report.top_products.map((product) => <div key={product.product_name} className="flex items-center justify-between gap-3 px-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-[#0F172A]">{product.product_name}</p><p className="mt-0.5 text-xs text-[#64748B]">{product.quantity_sold} terjual</p></div><p className="shrink-0 text-sm font-medium text-[#334155]">{money(product.revenue)}</p></div>)}</div> : <p className="p-5 text-sm text-[#64748B]">Belum ada produk terjual untuk periode ini.</p>}</section>
    </>}
  </main>;
}
