'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import ProductFormModal from '@/components/admin/ProductFormModal';
import {
  AdminProductSummary,
  AdminProductStats,
  AdminCategory,
} from '@/types/adminProduct';
import { adminProductService } from '@/services/adminProductService';
import {
  Package,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Edit2,
  Trash2,
  Loader2,
  ArrowUpDown,
  Eye,
  AlertCircle,
  Archive,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import { resolveApiAssetUrl } from '@/services/apiClient';

export default function AdminProductManagementPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  // Route Guard: Proteksi akses khusus admin penjual
  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || !isAdmin) {
        router.push('/officemsga/login');
      }
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  // Data States
  const [products, setProducts] = useState<AdminProductSummary[]>([]);
  const [stats, setStats] = useState<AdminProductStats | null>(null);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'low_stock'>('all');
  const [sortBy, setSortBy] = useState<string>('latest');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductSummary | null>(null);
  const [previewProduct, setPreviewProduct] = useState<AdminProductSummary | null>(null);

  // Notification Banner
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Delete Confirmation Dialog
  const [deletingProductId, setDeletingProductId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load Categories & Stats
  const loadInitialData = useCallback(async () => {
    const [statsRes, catRes] = await Promise.all([
      adminProductService.getStats(),
      adminProductService.getCategories(),
    ]);

    if (statsRes.success && statsRes.data) {
      setStats(statsRes.data);
    }
    if (catRes.success && catRes.data) {
      setCategories(catRes.data);
    }
  }, []);

  // Fetch Products with filters
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const filters: {
      q?: string;
      category_id?: string;
      is_active?: boolean;
      low_stock?: boolean;
      sort?: string;
    } = {};

    if (searchQuery.trim()) filters.q = searchQuery.trim();
    if (selectedCategory !== 'all') filters.category_id = selectedCategory;

    if (statusFilter === 'active') filters.is_active = true;
    if (statusFilter === 'inactive') filters.is_active = false;
    if (statusFilter === 'low_stock') filters.low_stock = true;

    filters.sort = sortBy;

    try {
      const res = await adminProductService.getProducts(filters);
      if (res.success && res.data) {
        setProducts(res.data);
      } else {
        setFeedbackMsg({ type: 'error', text: res.error || 'Gagal memuat daftar produk.' });
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, statusFilter, sortBy]);

  useEffect(() => {
    let active = true;
    if (isAuthenticated && isAdmin) {
      void Promise.resolve().then(() => {
        if (!active) return;
        loadInitialData();
        fetchProducts();
      });
    }
    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin, loadInitialData, fetchProducts]);

  // Handle Quick Toggle Active
  const handleToggleActive = async (id: number, currentStatus: boolean) => {
    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_active: !currentStatus } : p))
    );

    const res = await adminProductService.toggleActive(id);
    if (res.success) {
      setFeedbackMsg({
        type: 'success',
        text: `Status produk berhasil diubah menjadi ${!currentStatus ? 'Aktif' : 'Nonaktif'}.`,
      });
      loadInitialData();
    } else {
      // Revert if error
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_active: currentStatus } : p))
      );
      setFeedbackMsg({ type: 'error', text: res.error || 'Gagal mengubah status produk.' });
    }
  };

  // Handle Delete Product
  const confirmDeleteProduct = async () => {
    if (!deletingProductId) return;
    setIsDeleting(true);

    const res = await adminProductService.deleteProduct(deletingProductId);
    if (res.success) {
      setFeedbackMsg({ type: 'success', text: 'Produk berhasil dihapus dari katalog.' });
      setDeletingProductId(null);
      fetchProducts();
      loadInitialData();
    } else {
      setFeedbackMsg({ type: 'error', text: res.error || 'Gagal menghapus produk.' });
    }
    setIsDeleting(false);
  };

  if (authLoading || !isAuthenticated || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#1677FF] mb-3" />
        <p className="text-xs text-[#64748B]">Memverifikasi hak akses admin penjual...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto min-w-0 w-full max-w-7xl space-y-5 overflow-x-hidden p-4 sm:p-6 lg:p-8">
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">Produk</h1>
            <p className="mt-1 text-sm text-[#64748B]">Kelola katalog, harga, varian, dan stok.</p>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            pill={false}
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="w-full shrink-0 justify-center whitespace-nowrap sm:w-auto"
          >
            Tambah Produk Baru
          </Button>
        </div>

        {/* Feedback Alert */}
        {feedbackMsg && (
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between text-xs transition-all ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {feedbackMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span className="font-medium">{feedbackMsg.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedbackMsg(null)}
              className="text-xs underline hover:no-underline font-semibold cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* 4 Stat Metrik Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          
          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-[#64748B]">Total Produk</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-50 text-[#1677FF] flex items-center justify-center">
                <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-[#0F172A]">{stats?.total_products ?? products.length}</p>
            <p className="text-[10px] sm:text-[11px] text-[#64748B]">Terdaftar di sistem</p>
          </div>

          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-[#64748B]">Produk Aktif</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-600">
              {stats?.active_products ?? products.filter((p) => p.is_active).length}
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#64748B]">Tayang di katalog</p>
          </div>

          <Link
            href="/officemsga/peringatan-stok"
            className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1 hover:border-amber-300 hover:shadow-xs transition block group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-[#64748B] group-hover:text-amber-700 font-semibold transition">
                Peringatan Stok
              </span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-100 transition">
                <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-amber-600">
              {stats?.low_stock_products ?? products.filter((p) => p.has_low_stock).length}
            </p>
            <p className="text-[10px] sm:text-[11px] text-amber-700 font-medium flex flex-wrap items-center justify-between gap-1">
              <span>Stok ≤ ambang</span>
              <span className="underline underline-offset-2">Kelola &rarr;</span>
            </p>
          </Link>

          <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] sm:text-xs text-[#64748B]">Total Stok Bahan</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Archive className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <p className="text-xl sm:text-2xl font-black text-[#0F172A]">
              {stats?.total_stock?.toLocaleString('id-ID') ??
                products.reduce((acc, p) => acc + p.total_stock, 0).toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#64748B]">Lembar siap cetak</p>
          </div>

        </div>

        {/* Filter & Control Bar */}
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
          
          {/* Search Input */}
          <div className="relative w-full md:w-72 lg:w-80">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari stiker atau kategori..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#1677FF] focus:bg-white text-[#0F172A] focus:outline-hidden"
            />
          </div>

          {/* Filters & Sorting */}
          <div className="grid grid-cols-1 sm:grid-cols-3 md:flex items-center gap-2 w-full md:w-auto">
            
            {/* Filter Kategori */}
            <div className="flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] text-xs">
              <Filter className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-transparent text-[#0F172A] font-medium focus:outline-hidden cursor-pointer"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter Status */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive' | 'low_stock')}
              className="w-full md:w-auto bg-[#F8FAFC] px-3 py-1.5 rounded-xl border border-[#E2E8F0] text-xs font-medium text-[#0F172A] focus:outline-hidden cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="active">Hanya Aktif</option>
              <option value="inactive">Nonaktif</option>
              <option value="low_stock">⚠️ Stok Menipis</option>
            </select>

            {/* Sorting */}
            <div className="flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-transparent text-[#0F172A] font-medium focus:outline-hidden cursor-pointer"
              >
                <option value="latest">Terbaru</option>
                <option value="name">Nama (A - Z)</option>
                <option value="price_asc">Harga Terendah</option>
                <option value="price_desc">Harga Tertinggi</option>
                <option value="stock_asc">Stok Tersedikit</option>
                <option value="stock_desc">Stok Terbanyak</option>
              </select>
            </div>

          </div>

        </div>

        {/* Product Table Container */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
          
          {loading ? (
            <div className="p-16 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#1677FF]" />
              <p className="text-xs text-[#64748B]">Memuat daftar produk admin...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="p-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center mx-auto">
                <Package className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-sm text-[#0F172A]">Belum Ada Produk yang Sesuai</h3>
              <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                Coba sesuaikan kata kunci pencarian atau reset filter untuk melihat seluruh katalog.
              </p>
              <Button
                variant="secondary"
                size="sm"
                pill
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setStatusFilter('all');
                }}
              >
                Reset Filter
              </Button>
            </div>
          ) : (
            <>
            <div className="grid min-w-0 max-w-full gap-3 p-3 md:hidden">
              {products.map((p) => {
                const priceRange =
                  p.price_min && p.price_max
                    ? p.price_min === p.price_max
                      ? `Rp ${p.price_min.toLocaleString('id-ID')}`
                      : `Rp ${p.price_min.toLocaleString('id-ID')} – ${p.price_max.toLocaleString('id-ID')}`
                    : 'Harga belum diatur';

                return (
                  <article key={p.id} className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-2xs">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-[#F1F5F9]">
                        {p.image_url ? (
                          <Image src={resolveApiAssetUrl(p.image_url)} alt={p.name} fill sizes="64px" unoptimized className="object-cover" />
                        ) : (
                          <Package className="absolute inset-0 m-auto h-6 w-6 text-[#94A3B8]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="line-clamp-2 text-sm font-bold text-[#0F172A] leading-snug">{p.name}</h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                          <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 font-medium text-[#334155]">
                            {p.category?.name || 'Tanpa kategori'}
                          </span>
                          <span>·</span>
                          <span>{p.variants_count || p.variants?.length || 0} varian</span>
                          {p.has_low_stock && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              <AlertTriangle className="h-2.5 w-2.5" />
                              Stok Menipis
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-bold text-[#1677FF]">{priceRange}</span>
                          <span className="text-[11px] text-[#64748B]">
                            · Stok: <strong className="text-[#0F172A]">{p.total_stock}</strong> pcs
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-[#F1F5F9] pt-2.5">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(p.id, p.is_active)}
                        aria-label={`${p.is_active ? 'Nonaktifkan' : 'Aktifkan'} ${p.name}`}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          p.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${p.is_active ? 'bg-emerald-600' : 'bg-slate-400'}`} />
                        <span>{p.is_active ? 'Aktif' : 'Nonaktif'}</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewProduct(p)}
                          aria-label={`Pratinjau ${p.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] active:scale-95 transition-all"
                          title="Lihat Pratinjau"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => { setEditingProduct(p); setIsModalOpen(true); }}
                          aria-label={`Edit ${p.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#C5E8FF] bg-[#EAF4FF] text-[#1677FF] hover:bg-[#D4EDFF] active:scale-95 transition-all"
                          title="Edit Produk"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingProductId(p.id)}
                          aria-label={`Hapus ${p.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 active:scale-95 transition-all"
                          title="Hapus Produk"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[780px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                    <th className="py-3.5 px-4 sm:px-6">Produk Stiker</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Rentang Harga</th>
                    <th className="py-3.5 px-4">Total Stok</th>
                    <th className="py-3.5 px-4 text-center">Status Tayang</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#F1F5F9] text-xs">
                  {products.map((p) => {
                    const priceRange =
                      p.price_min && p.price_max
                        ? p.price_min === p.price_max
                          ? `Rp ${p.price_min.toLocaleString('id-ID')}`
                          : `Rp ${p.price_min.toLocaleString('id-ID')} – ${p.price_max.toLocaleString('id-ID')}`
                        : '-';

                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors">
                        
                        {/* Produk Name & Varian Info */}
                        <td className="py-4 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-[#F1F5F9] shrink-0">
                              {p.image_url ? <Image src={resolveApiAssetUrl(p.image_url)} alt={p.name} fill sizes="48px" unoptimized className="object-cover" /> : <Package className="absolute inset-0 m-auto h-4 w-4 text-[#94A3B8]" />}
                            </div>
                            <div className="space-y-0.5">
                              <p className="font-bold text-[#0F172A] hover:text-[#1677FF] transition-colors">
                                {p.name}
                              </p>
                              <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                                <span>{p.variants_count || p.variants?.length || 0} varian</span>
                                {p.has_low_stock && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                    <AlertTriangle className="w-2.5 h-2.5" />
                                    Stok Menipis
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Kategori */}
                        <td className="py-4 px-4 text-[#64748B]">
                          <span className="px-2.5 py-1 rounded-full bg-[#F1F5F9] text-[#0F172A] font-medium text-[11px]">
                            {p.category?.name || 'Tanpa kategori'}
                          </span>
                        </td>

                        {/* Harga Range */}
                        <td className="py-4 px-4 font-bold text-[#1677FF]">
                          {priceRange}
                        </td>

                        {/* Stok Total */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-[#0F172A]">
                              {p.total_stock.toLocaleString('id-ID')}
                            </span>
                            <span className="text-[11px] text-[#94A3B8]">pcs</span>
                          </div>
                        </td>

                        {/* Toggle Status Aktif */}
                        <td className="py-4 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(p.id, p.is_active)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                              p.is_active
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                            title="Klik untuk ubah status aktif produk"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                p.is_active ? 'bg-emerald-600' : 'bg-slate-400'
                              }`}
                            />
                            <span>{p.is_active ? 'Aktif' : 'Nonaktif'}</span>
                          </button>
                        </td>

                        {/* Aksi Edit & Hapus */}
                        <td className="py-4 px-4 sm:px-6 text-right">
                          <div className="flex items-center justify-end gap-1 sm:gap-1.5">
                            
                            <button type="button" onClick={() => setPreviewProduct(p)} className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#1677FF] hover:bg-[#EAF4FF] rounded-xl" title="Pratinjau produk admin"><Eye className="w-4 h-4" /></button>

                            {/* Tombol Edit */}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(p);
                                setIsModalOpen(true);
                              }}
                              className="w-8 h-8 sm:w-8 sm:h-8 flex items-center justify-center text-[#1677FF] hover:bg-[#EAF4FF] rounded-xl transition-colors cursor-pointer active:scale-95"
                              title="Edit produk & varian"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            {/* Tombol Hapus */}
                            <button
                              type="button"
                              onClick={() => setDeletingProductId(p.id)}
                              className="w-8 h-8 sm:w-8 sm:h-8 flex items-center justify-center text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer active:scale-95"
                              title="Hapus produk"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          )}

        </div>

      {/* Modal Tambah & Edit Produk */}
      <ProductFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProduct(null);
        }}
        onSuccess={(msg) => {
          setFeedbackMsg({ type: 'success', text: msg });
          fetchProducts();
          loadInitialData();
        }}
        editingProduct={editingProduct}
        categories={categories}
        onCategoryCreated={(newCat) => {
          setCategories((prev) => {
            if (prev.some((c) => c.id === newCat.id)) return prev;
            return [...prev, newCat];
          });
        }}
      />

      {previewProduct && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs" onClick={() => setPreviewProduct(null)}>
          <section role="dialog" aria-modal="true" aria-label={`Pratinjau ${previewProduct.name}`} onClick={(event) => event.stopPropagation()} className="max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#0F172A]">Pratinjau Produk</h2>
              <button type="button" onClick={() => setPreviewProduct(null)} className="rounded-xl px-3 py-1.5 text-xs font-semibold text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer">
                Tutup
              </button>
            </div>
            <div className="grid gap-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-100 bg-[#F1F5F9]">
                {previewProduct.image_url ? (
                  <Image src={resolveApiAssetUrl(previewProduct.image_url)} alt={previewProduct.name} fill sizes="(max-width: 640px) 90vw, 300px" unoptimized className="object-cover" />
                ) : (
                  <Package className="absolute inset-0 m-auto h-12 w-12 text-[#94A3B8]" />
                )}
              </div>
              <div className="space-y-2">
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${previewProduct.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                  {previewProduct.is_active ? 'Tayang di Katalog' : 'Nonaktif · Pratinjau Admin'}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug">{previewProduct.name}</h3>
                <p className="text-xs text-[#64748B]">{previewProduct.category?.name || 'Tanpa kategori'}</p>
                <p className="whitespace-pre-wrap text-xs sm:text-sm leading-relaxed text-[#475569]">{previewProduct.description || 'Belum ada deskripsi.'}</p>
                <h4 className="pt-2 text-xs font-bold text-[#334155] uppercase tracking-wider">Opsi dan Harga</h4>
                <div className="flex flex-wrap gap-2">
                  {previewProduct.variants.map((variant) => (
                    <span key={variant.id || variant.size_label} className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#334155]">
                      {[variant.option1_value, variant.option2_value].filter(Boolean).join(' · ') || variant.size_label} — <strong className="text-[#1677FF]">Rp {Number(variant.price).toLocaleString('id-ID')}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus Produk */}
      {deletingProductId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-[#E2E8F0] shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#0F172A]">Hapus Produk Ini?</h3>
              <p className="text-xs text-[#64748B] mt-1.5">
                Produk akan dihapus permanen dari sistem katalog. Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Button
                variant="secondary"
                size="sm"
                pill
                onClick={() => setDeletingProductId(null)}
                disabled={isDeleting}
              >
                Batal
              </Button>
              <Button
                variant="danger"
                size="sm"
                pill
                onClick={confirmDeleteProduct}
                isLoading={isDeleting}
              >
                Ya, Hapus
              </Button>
            </div>
          </div>
        </div>
      )}

    </main>
  );
}

