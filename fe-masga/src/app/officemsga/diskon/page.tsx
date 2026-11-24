'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, RefreshCw, Tag, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { adminProductService } from '@/services/adminProductService';
import { adminDiscountService, type DiscountRule } from '@/services/adminDiscountService';
import type { AdminProductSummary } from '@/types/adminProduct';

const fieldClass = 'w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15';
const dateValue = (value: string | null) => value ? new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(value)) : '';

export default function AdminDiscountPage() {
  const router = useRouter();
  const { token, isAuthenticated, isAdmin, isLoading } = useAuth();
  const [products, setProducts] = useState<AdminProductSummary[]>([]);
  const [rules, setRules] = useState<DiscountRule[]>([]);
  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [conditionType, setConditionType] = useState<'min_order_amount' | 'min_quantity'>('min_order_amount');
  const [conditionValue, setConditionValue] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => { if (!isLoading && (!isAuthenticated || !isAdmin)) router.replace('/officemsga/login'); }, [isLoading, isAuthenticated, isAdmin, router]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true); setError('');
    const [productResponse, ruleResponse] = await Promise.all([
      adminProductService.getProducts(), adminDiscountService.listAll(token),
    ]);
    if (!productResponse.success || !productResponse.data) {
      setError(productResponse.error || 'Produk gagal dimuat.'); setLoading(false); return;
    }
    setProducts(productResponse.data);
    if (productResponse.data[0]) setProductId((current) => current || String(productResponse.data?.[0]?.id || ''));
    if (ruleResponse.success && ruleResponse.data) setRules(ruleResponse.data);
    else setError(ruleResponse.error || 'Aturan diskon gagal dimuat.');
    setLoading(false);
  }, [token]);

  useEffect(() => { if (isAuthenticated && isAdmin) void Promise.resolve().then(load); }, [isAuthenticated, isAdmin, load]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if (!token || !productId) return;
    setSaving(true); setError(''); setNotice('');
    const result = await adminDiscountService.create(Number(productId), {
      name: name.trim(), condition_type: conditionType, condition_value: Number(conditionValue),
      discount_type: discountType, discount_value: Number(discountValue), is_active: true,
      starts_at: startsAt ? new Date(startsAt).toISOString() : null,
      ends_at: endsAt ? new Date(endsAt).toISOString() : null,
      max_uses: maxUses ? Number(maxUses) : null,
    }, token);
    if (result.success) { setName(''); setConditionValue(''); setDiscountValue(''); setStartsAt(''); setEndsAt(''); setMaxUses(''); setNotice('Aturan diskon disimpan.'); await load(); }
    else setError(result.error || 'Aturan diskon gagal disimpan.');
    setSaving(false);
  };

  const toggle = async (rule: DiscountRule) => {
    if (!token) return; const result = await adminDiscountService.toggle(rule.id, token);
    if (result.success) setRules((current) => current.map((item) => item.id === rule.id ? { ...item, is_active: !item.is_active } : item));
    else setError(result.error || 'Status gagal diubah.');
  };

  const remove = async (rule: DiscountRule) => {
    if (!token || !window.confirm(`Hapus aturan “${rule.name}”?`)) return;
    const result = await adminDiscountService.remove(rule.id, token);
    if (result.success) setRules((current) => current.filter((item) => item.id !== rule.id));
    else setError(result.error || 'Aturan gagal dihapus.');
  };

  if (isLoading || !isAuthenticated || !isAdmin) return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" /></div>;
  return <main className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6 lg:p-8">
    <header><h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">Diskon otomatis</h1><p className="mt-1 text-sm text-[#64748B]">Buat potongan yang diterapkan saat pesanan memenuhi syarat.</p></header>
    {(error || notice) && <div role={error ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${error ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>{error || notice}</div>}
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)]">
      <form onSubmit={submit} className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex items-center gap-2"><span className="rounded-lg bg-blue-50 p-2 text-[#1677FF]"><Plus className="h-4 w-4" /></span><h2 className="text-base font-semibold">Aturan baru</h2></div>
        <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Nama aturan<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Hemat belanja banyak" className={fieldClass} /></label>
        <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Produk<select required value={productId} onChange={(e) => setProductId(e.target.value)} className={fieldClass}><option value="" disabled>Pilih produk</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Syarat<select value={conditionType} onChange={(e) => setConditionType(e.target.value as typeof conditionType)} className={fieldClass}><option value="min_order_amount">Minimum belanja (Rp)</option><option value="min_quantity">Jumlah barang (pcs)</option></select></label>
          <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Nilai syarat<input required type="number" min="1" step="1" value={conditionValue} onChange={(e) => setConditionValue(e.target.value)} className={fieldClass} /></label>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Jenis potongan<select value={discountType} onChange={(e) => setDiscountType(e.target.value as typeof discountType)} className={fieldClass}><option value="percentage">Persentase (%)</option><option value="fixed">Nominal (Rp)</option></select></label>
          <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Nilai potongan<input required type="number" min="1" max={discountType === 'percentage' ? 100 : undefined} step="1" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className={fieldClass} /></label>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="block space-y-1.5 text-xs font-medium text-[#334155]">Mulai berlaku<input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={fieldClass} /></label><label className="block space-y-1.5 text-xs font-medium text-[#334155]">Berakhir<input type="datetime-local" min={startsAt || undefined} value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className={fieldClass} /></label></div>
        <label className="block space-y-1.5 text-xs font-medium text-[#334155]">Batas pemakaian <span className="font-normal text-[#64748B]">(opsional)</span><input type="number" min="1" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Tanpa batas" className={fieldClass} /></label>
        <button disabled={saving || !products.length} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-4 text-sm font-medium text-white hover:bg-[#0F6AF0] disabled:cursor-not-allowed disabled:opacity-50">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Simpan aturan</button>
      </form>

      <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] p-4 sm:px-5"><div><h2 className="text-base font-semibold">Aturan yang berlaku</h2><p className="mt-1 text-xs text-[#64748B]">{rules.length} aturan</p></div><button type="button" onClick={() => void load()} aria-label="Muat ulang aturan diskon" className="rounded-lg p-2 text-[#475569] hover:bg-[#F1F5F9]"><RefreshCw className="h-4 w-4" /></button></div>
        {loading ? <div className="flex justify-center p-10"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" /></div> : rules.length === 0 ? <div className="p-10 text-center"><Tag className="mx-auto h-6 w-6 text-[#94A3B8]" /><p className="mt-2 text-sm font-medium text-[#334155]">Belum ada aturan diskon</p><p className="mt-1 text-xs text-[#64748B]">Aturan diskon yang dibuat akan muncul di sini.</p></div> : <ul className="divide-y divide-[#F1F5F9]">{rules.map((rule) => <li key={rule.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-[#0F172A]">{rule.name}</h3><span className={`rounded-full px-2 py-0.5 text-[11px] ${rule.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{rule.is_active ? 'Aktif' : 'Nonaktif'}</span></div><p className="mt-1 text-xs text-[#64748B]">{rule.product?.name} · {rule.condition_type === 'min_quantity' ? `Min. ${rule.condition_value} pcs` : `Min. Rp ${Number(rule.condition_value).toLocaleString('id-ID')}`} · Potongan {rule.discount_type === 'percentage' ? `${rule.discount_value}%` : `Rp ${Number(rule.discount_value).toLocaleString('id-ID')}`}</p><p className="mt-1 text-xs text-[#94A3B8]">{dateValue(rule.starts_at) || 'Langsung berlaku'}{rule.ends_at ? ` – ${dateValue(rule.ends_at)}` : ''} · Terpakai {rule.used_count}{rule.max_uses ? `/${rule.max_uses}` : ''}</p></div><div className="flex shrink-0 gap-2"><button type="button" onClick={() => void toggle(rule)} className="rounded-md border border-[#CBD5E1] px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC]">{rule.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button><button type="button" onClick={() => void remove(rule)} aria-label={`Hapus aturan ${rule.name}`} className="rounded-md p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button></div></li>)}</ul>}
      </section>
    </div>
  </main>;
}
