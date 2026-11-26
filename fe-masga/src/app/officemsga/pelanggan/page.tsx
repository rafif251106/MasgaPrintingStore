'use client';

import React, { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldAlert,
  ShoppingBag,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { formatRupiah } from '@/lib/api';
import { adminCustomerService } from '@/services/adminCustomerService';
import type {
  AdminCustomerDetailData,
  AdminCustomerSummary,
  PaginatedResponse,
} from '@/types/adminCustomer';
import type { OrderHistoryOrder, OrderStatus } from '@/types/orderHistory';

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  belum_bayar: {
    label: 'Belum Bayar',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock,
  },
  menunggu_verifikasi: {
    label: 'Menunggu Verifikasi',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: ShieldAlert,
  },
  paid: {
    label: 'Dibayar',
    badgeClass: 'bg-blue-50 text-[#1677FF] border-blue-200',
    icon: CreditCard,
  },
  dikemas: {
    label: 'Dikemas',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    icon: Package,
  },
  dikirim: {
    label: 'Sedang Dikirim',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: Truck,
  },
  selesai: {
    label: 'Selesai',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
  batal: {
    label: 'Dibatalkan',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
  dibatalkan: {
    label: 'Dibatalkan',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    icon: XCircle,
  },
};

const formatDateTime = (value: string | null | undefined) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
};

const formatDate = (value: string | null | undefined) => {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
  }).format(parsed);
};

const toNumber = (value: number | string | null | undefined): number => {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? num : 0;
};

export default function AdminPelangganPage() {
  const router = useRouter();
  const { token, isAuthenticated, isAdmin, isLoading } = useAuth();

  const [customersPage, setCustomersPage] =
    useState<PaginatedResponse<AdminCustomerSummary> | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal Detail & Riwayat Transaksi Pelanggan
  const [activeCustomerId, setActiveCustomerId] = useState<number | null>(null);
  const [detailData, setDetailData] = useState<AdminCustomerDetailData | null>(null);
  const [detailPage, setDetailPage] = useState(1);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      router.replace('/officemsga/login');
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  const loadCustomers = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');

    const res = await adminCustomerService.list(
      { search: appliedSearch, page, per_page: 12 },
      token
    );

    if (res.success && res.data) {
      setCustomersPage(res.data);
    } else {
      setError(res.error || 'Gagal memuat data pelanggan.');
    }
    setLoading(false);
  }, [token, appliedSearch, page]);

  useEffect(() => {
    if (isAuthenticated && isAdmin) {
      void Promise.resolve().then(loadCustomers);
    }
  }, [isAuthenticated, isAdmin, loadCustomers]);

  const loadCustomerDetail = useCallback(
    async (customerId: number, orderPage: number) => {
      if (!token) return;
      setDetailLoading(true);
      setDetailError('');

      const res = await adminCustomerService.detail(
        customerId,
        { page: orderPage, per_page: 5 },
        token
      );

      if (res.success && res.data) {
        setDetailData(res.data);
      } else {
        setDetailError(res.error || 'Gagal memuat riwayat transaksi pelanggan.');
      }
      setDetailLoading(false);
    },
    [token]
  );

  const openCustomerModal = (customer: AdminCustomerSummary) => {
    setActiveCustomerId(customer.id);
    setDetailPage(1);
    setDetailData({
      customer,
      orders: {
        current_page: 1,
        data: [],
        last_page: 1,
        per_page: 5,
        total: customer.orders_count,
        from: null,
        to: null,
      },
    });
    void loadCustomerDetail(customer.id, 1);
  };

  const closeCustomerModal = () => {
    setActiveCustomerId(null);
    setDetailData(null);
    setDetailError('');
  };

  const handleDetailPageChange = (nextPage: number) => {
    if (!activeCustomerId) return;
    setDetailPage(nextPage);
    void loadCustomerDetail(activeCustomerId, nextPage);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleResetSearch = () => {
    setSearchInput('');
    setAppliedSearch('');
    setPage(1);
  };

  if (isLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#1677FF] mb-2" />
        <p className="text-xs text-[#64748B]">Memverifikasi akses admin...</p>
      </div>
    );
  }

  const customers = customersPage?.data ?? [];
  const totalCustomers = customersPage?.total ?? 0;
  const pageOrdersCount = customers.reduce((sum, c) => sum + (c.orders_count || 0), 0);
  const pageTotalSpent = customers.reduce((sum, c) => sum + toNumber(c.total_spent), 0);
  const latestTransactionDate = customers[0]?.orders_max_created_at ?? null;

  return (
    <main className="mx-auto min-w-0 w-full max-w-7xl space-y-5 overflow-x-hidden p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">
            Data &amp; Riwayat Pelanggan
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Pantau kontak pelanggan, total belanja, dan riwayat transaksi pesanan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadCustomers()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-60 transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat ulang</span>
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Stat Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-[#64748B]">Total Pelanggan</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center">
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#0F172A]">{totalCustomers}</p>
          <p className="text-[10px] sm:text-[11px] text-[#64748B]">Pernah bertransaksi</p>
        </article>

        <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-[#64748B]">Pesanan (Halaman)</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-[#0F172A]">{pageOrdersCount}</p>
          <p className="text-[10px] sm:text-[11px] text-[#64748B]">Total pesanan tampil</p>
        </article>

        <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-[#64748B]">Belanja (Halaman)</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <p className="text-base sm:text-xl font-black text-[#0F172A] truncate">
            {formatRupiah(pageTotalSpent)}
          </p>
          <p className="text-[10px] sm:text-[11px] text-[#64748B]">Transaksi terbayar</p>
        </article>

        <article className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs text-[#64748B]">Aktivitas Terbaru</span>
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#0F172A] pt-1">
            {formatDate(latestTransactionDate)}
          </p>
          <p className="text-[10px] sm:text-[11px] text-[#64748B]">Transaksi terakhir</p>
        </article>
      </section>

      {/* Search & Customer List Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white shadow-2xs overflow-hidden">
        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row gap-2.5 p-3.5 sm:p-4 border-b border-[#E2E8F0] bg-[#F8FAFC]/60"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama, email, atau nomor telepon pelanggan..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1677FF] focus:outline-hidden focus:ring-2 focus:ring-[#1677FF]/15"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 sm:flex-none rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Cari
            </button>
            {appliedSearch && (
              <button
                type="button"
                onClick={handleResetSearch}
                className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1677FF] mb-2" />
            <p className="text-xs text-[#64748B]">Memuat daftar pelanggan...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-14 px-4 text-center">
            <Users className="w-9 h-9 text-[#94A3B8] mx-auto mb-2.5" />
            <p className="text-sm font-semibold text-[#0F172A]">
              {appliedSearch ? 'Pelanggan tidak ditemukan' : 'Belum ada data pelanggan'}
            </p>
            <p className="text-xs text-[#64748B] mt-1">
              {appliedSearch
                ? `Tidak ada pelanggan yang cocok dengan kata kunci "${appliedSearch}".`
                : 'Pelanggan yang sudah pernah membuat pesanan akan muncul di sini.'}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-[#E2E8F0]">
              {customers.map((customer) => (
                <div key={customer.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#1677FF] font-black text-sm flex items-center justify-center shrink-0">
                        {customer.name ? customer.name.charAt(0).toUpperCase() : 'P'}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#0F172A] truncate">{customer.name}</p>
                        <p className="text-xs text-[#64748B] truncate">{customer.email}</p>
                        {customer.phone && (
                          <p className="text-[11px] text-[#64748B] mt-0.5">{customer.phone}</p>
                        )}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#1677FF] text-[11px] font-bold shrink-0">
                      {customer.orders_count} pesanan
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F8FAFC] p-2.5 text-xs border border-[#E2E8F0]">
                    <div>
                      <span className="text-[10px] text-[#64748B] block">Total Belanja</span>
                      <span className="font-bold text-[#0F172A]">
                        {formatRupiah(toNumber(customer.total_spent))}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#64748B] block">Transaksi Terakhir</span>
                      <span className="font-medium text-[#334155]">
                        {formatDate(customer.orders_max_created_at)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openCustomerModal(customer)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white py-2 text-xs font-semibold text-[#1677FF] hover:bg-[#EAF4FF] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lihat Riwayat Transaksi</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 px-4">Pelanggan</th>
                    <th className="py-3 px-4">Kontak</th>
                    <th className="py-3 px-4 text-center">Jumlah Pesanan</th>
                    <th className="py-3 px-4 text-right">Total Belanja</th>
                    <th className="py-3 px-4">Transaksi Terakhir</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="hover:bg-[#F8FAFC]/80 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-[#EAF4FF] text-[#1677FF] font-black text-xs flex items-center justify-center shrink-0">
                            {customer.name ? customer.name.charAt(0).toUpperCase() : 'P'}
                          </div>
                          <div>
                            <p className="font-bold text-[#0F172A]">{customer.name}</p>
                            <p className="text-[11px] text-[#64748B]">
                              Bergabung {formatDate(customer.created_at)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-[#0F172A] font-medium">{customer.email}</p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {customer.phone || 'Belum ada nomor HP'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1677FF] font-bold text-[11px]">
                          {customer.orders_count} pesanan
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#0F172A]">
                        {formatRupiah(toNumber(customer.total_spent))}
                      </td>
                      <td className="py-3.5 px-4 text-[#475569]">
                        {formatDateTime(customer.orders_max_created_at)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openCustomerModal(customer)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#1677FF] hover:bg-[#EAF4FF] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Riwayat</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {customersPage && customersPage.last_page > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 text-xs text-[#64748B]">
                <span>
                  Menampilkan {customersPage.from ?? 0}–{customersPage.to ?? 0} dari{' '}
                  {customersPage.total} pelanggan
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={customersPage.current_page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Sebelumnya</span>
                  </button>
                  <span className="px-2 font-semibold text-[#0F172A]">
                    {customersPage.current_page} / {customersPage.last_page}
                  </span>
                  <button
                    type="button"
                    disabled={customersPage.current_page >= customersPage.last_page}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 font-medium text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Modal Detail Pelanggan & Riwayat Transaksi */}
      {activeCustomerId !== null && detailData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCustomerModal();
          }}
        >
          <div className="relative flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5 sm:px-6">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#EAF4FF] text-[#1677FF] font-black text-sm flex items-center justify-center shrink-0">
                  {detailData.customer.name
                    ? detailData.customer.name.charAt(0).toUpperCase()
                    : 'P'}
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-[#0F172A] truncate">
                    {detailData.customer.name}
                  </h2>
                  <p className="text-xs text-[#64748B] truncate">
                    Data kontak &amp; riwayat transaksi pelanggan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCustomerModal}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
                aria-label="Tutup detail pelanggan"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {/* Contact & Summary Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs">
                <div className="flex items-center gap-2.5 text-[#334155]">
                  <Mail className="w-4 h-4 text-[#1677FF] shrink-0" />
                  <span className="truncate">{detailData.customer.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#334155]">
                  <Phone className="w-4 h-4 text-[#1677FF] shrink-0" />
                  <span>{detailData.customer.phone || 'Belum ada nomor telepon'}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#334155]">
                  <Calendar className="w-4 h-4 text-[#1677FF] shrink-0" />
                  <span>Bergabung: {formatDate(detailData.customer.created_at)}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#334155]">
                  <Wallet className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Total Belanja:{' '}
                    <strong className="text-[#0F172A]">
                      {formatRupiah(toNumber(detailData.customer.total_spent))}
                    </strong>{' '}
                    ({detailData.customer.orders_count} pesanan)
                  </span>
                </div>
              </div>

              {/* Orders History List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#1677FF]">
                  Riwayat Transaksi ({detailData.orders.total})
                </h3>

                {detailError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    {detailError}
                  </div>
                )}

                {detailLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="w-6 h-6 animate-spin text-[#1677FF]" />
                  </div>
                ) : detailData.orders.data.length === 0 ? (
                  <div className="rounded-2xl border border-[#E2E8F0] p-8 text-center text-xs text-[#64748B]">
                    Belum ada transaksi untuk pelanggan ini.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {detailData.orders.data.map((order: OrderHistoryOrder) => {
                      const badge = STATUS_BADGE[order.status] || STATUS_BADGE.belum_bayar;
                      const BadgeIcon = badge.icon;
                      return (
                        <article
                          key={order.id}
                          className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 sm:p-4 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-[#F1F5F9]">
                            <div>
                              <p className="text-xs font-bold font-mono text-[#0F172A]">
                                {order.order_number}
                              </p>
                              <p className="text-[11px] text-[#64748B]">
                                {formatDateTime(order.created_at)}
                              </p>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-3">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.badgeClass}`}
                              >
                                <BadgeIcon className="w-3 h-3" />
                                <span>{badge.label}</span>
                              </span>
                              <span className="text-xs sm:text-sm font-black text-[#1677FF]">
                                {formatRupiah(toNumber(order.grand_total))}
                              </span>
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="space-y-1.5">
                            {order.items?.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-2 text-xs"
                              >
                                <span className="text-[#334155] truncate">
                                  {item.product_name}{' '}
                                  <span className="text-[#64748B]">
                                    ({item.size_label}) &times; {item.quantity}
                                  </span>
                                </span>
                                <span className="font-semibold text-[#0F172A] shrink-0">
                                  {formatRupiah(toNumber(item.subtotal))}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Shipment & Payment Meta */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-[#F1F5F9] text-[11px] text-[#64748B]">
                            {order.shipment && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#94A3B8]" />
                                {order.shipment.courier.toUpperCase()} {order.shipment.service} ·{' '}
                                {order.shipment.city}
                              </span>
                            )}
                            {order.payment && (
                              <span className="inline-flex items-center gap-1">
                                <CreditCard className="w-3 h-3 text-[#94A3B8]" />
                                {order.payment.method?.toUpperCase()}
                                {order.payment.bank ? ` (${order.payment.bank.toUpperCase()})` : ''}
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Detail Orders Pagination */}
                {detailData.orders.last_page > 1 && (
                  <div className="flex items-center justify-between pt-2 text-xs text-[#64748B]">
                    <span>
                      Halaman {detailPage} dari {detailData.orders.last_page}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={detailPage <= 1 || detailLoading}
                        onClick={() => handleDetailPageChange(detailPage - 1)}
                        className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
                      >
                        Sebelumnya
                      </button>
                      <button
                        type="button"
                        disabled={detailPage >= detailData.orders.last_page || detailLoading}
                        onClick={() => handleDetailPageChange(detailPage + 1)}
                        className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 font-medium text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
                      >
                        Berikutnya
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
