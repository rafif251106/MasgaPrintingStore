'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, Loader2, Package, ShoppingBag, TrendingUp } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminProductService } from '@/services/adminProductService';
import { orderHistoryService } from '@/services/orderHistoryService';
import { request } from '@/services/apiClient';
import type { AdminProductStats } from '@/types/adminProduct';

interface SalesSummary {
  summary: { total_revenue: number; total_orders: number; average_order_value: number };
  daily_sales: Array<{ date: string; orders: number; revenue: number }>;
  top_products: Array<{ product_name: string; quantity_sold: number; revenue: number }>;
}

const currency = (value: number) => new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
}).format(value || 0);

export default function AdminDashboardPage() {
  const router = useRouter();
  const { token, user, isAuthenticated, isAdmin, isLoading } = useAuth();
  const [stats, setStats] = useState<AdminProductStats | null>(null);
  const [sales, setSales] = useState<SalesSummary | null>(null);
  const [pendingOrders, setPendingOrders] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) router.replace('/officemsga/login');
  }, [isLoading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (!isAuthenticated || !isAdmin || !token) return;
    let active = true;
    Promise.all([
      adminProductService.getStats(),
      request<{ status: string; data: SalesSummary }>('/admin/dashboard/sales', { cache: 'no-store' }, token),
      orderHistoryService.listAdminWithCounts({ page: 1, per_page: 1 }, token),
    ]).then(([productRes, salesRes, ordersRes]) => {
      if (!active) return;
      if (productRes.success && productRes.data) setStats(productRes.data);
      if (salesRes.success && salesRes.data) setSales(salesRes.data.data);
      else setError(salesRes.error || 'Data ringkasan penjualan belum dapat dimuat.');
      if (ordersRes.success && ordersRes.data) {
        const counts = ordersRes.data.statusCounts;
        setPendingOrders((counts.paid || 0) + (counts.menunggu_verifikasi || 0));
      }
    }).catch(() => {
      if (active) setError('Terjadi kendala saat memuat ringkasan.');
    });
    return () => { active = false; };
  }, [isAuthenticated, isAdmin, token]);

  if (isLoading || !isAuthenticated || !isAdmin) {
    return <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#64748B]"><Loader2 className="h-4 w-4 animate-spin" />Memuat ringkasan…</div>;
  }

  const daily = sales?.daily_sales.slice(-7) ?? [];
  const maxRevenue = Math.max(...daily.map((day) => day.revenue), 1);

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[#64748B]">Ringkasan toko</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A]">Halo, {user?.name || 'Admin'}</h1>
          <p className="mt-1 text-sm text-[#64748B]">Pantau pesanan, penjualan, dan stok toko.</p>
        </div>
        <Link href="/officemsga/produk" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-4 text-sm font-medium text-white hover:bg-[#0F6AF0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1677FF]">
          <Package className="h-4 w-4" /> Tambah produk
        </Link>
      </section>

      {error && <div role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Statistik toko">
        {[
          { label: 'Pendapatan 30 hari', value: sales ? currency(sales.summary.total_revenue) : '—', icon: TrendingUp, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Pesanan lunas', value: sales?.summary.total_orders ?? '—', icon: ShoppingBag, tone: 'text-blue-700 bg-blue-50' },
          { label: 'Perlu tindakan', value: pendingOrders ?? '—', icon: AlertTriangle, tone: 'text-amber-700 bg-amber-50' },
          { label: 'Produk aktif', value: stats?.active_products ?? '—', icon: Package, tone: 'text-violet-700 bg-violet-50' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2"><p className="text-xs font-medium text-[#64748B] sm:text-sm">{label}</p><span className={`rounded-lg p-2 ${tone}`}><Icon className="h-4 w-4" /></span></div>
            <p className="mt-4 truncate text-xl font-semibold text-[#0F172A] sm:text-2xl">{value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)]">
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="text-base font-semibold text-[#0F172A]">Penjualan harian</h2><p className="mt-1 text-xs text-[#64748B]">7 hari terakhir</p></div>
            <Link href="/officemsga/laporan" className="inline-flex items-center gap-1 text-xs font-medium text-[#1677FF] hover:underline">Lihat laporan <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          {daily.length ? <div className="mt-6 grid h-40 grid-cols-7 items-end gap-2 sm:gap-4">
            {daily.map((day) => <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
              <div className="w-full rounded-t bg-[#1677FF] min-h-1" style={{ height: `${Math.max(4, day.revenue / maxRevenue * 100)}%` }} title={currency(day.revenue)} />
              <span className="text-[10px] text-[#64748B]">{new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${day.date}T00:00:00`))}</span>
            </div>)}
          </div> : <p className="mt-8 text-sm text-[#64748B]">Belum ada transaksi pada periode ini.</p>}
        </article>

        <article className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <h2 className="text-base font-semibold text-[#0F172A]">Perlu ditinjau</h2>
          <p className="mt-1 text-xs text-[#64748B]">Hal yang perlu perhatian hari ini.</p>
          <div className="mt-4 divide-y divide-[#F1F5F9]">
            <Link href="/officemsga/pesanan" className="flex items-center justify-between gap-3 py-3 text-sm hover:text-[#1677FF]"><span>Pesanan menunggu proses</span><span className="font-semibold">{pendingOrders ?? '—'}</span></Link>
            <Link href="/officemsga/peringatan-stok" className="flex items-center justify-between gap-3 py-3 text-sm hover:text-[#1677FF]"><span>Produk dengan stok rendah</span><span className="font-semibold">{stats?.low_stock_products ?? '—'}</span></Link>
          </div>
          <Link href="/officemsga/pesanan" className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#1677FF] hover:underline">Buka daftar pesanan <ArrowRight className="h-3.5 w-3.5" /></Link>
        </article>
      </section>

      <section aria-labelledby="top-products-title" className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div>
          <h2 id="top-products-title" className="text-base font-semibold text-[#0F172A]">Produk terlaris</h2>
          <p className="mt-1 text-xs text-[#64748B]">Berdasarkan jumlah terjual dalam 30 hari terakhir.</p>
        </div>
        {sales?.top_products.length ? (
          <ol className="mt-4 divide-y divide-[#F1F5F9]">
            {sales.top_products.map((product, index) => (
              <li key={product.product_name} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1D4ED8]">{index + 1}</span>
                  <span className="truncate text-sm font-medium text-[#0F172A]">{product.product_name}</span>
                </div>
                <span className="shrink-0 text-right text-xs text-[#64748B]">{product.quantity_sold} terjual · {currency(product.revenue)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 text-sm text-[#64748B]">Belum ada produk terjual pada periode ini.</p>
        )}
      </section>
    </main>
  );
}
