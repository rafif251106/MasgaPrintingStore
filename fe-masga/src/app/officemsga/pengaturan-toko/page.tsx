
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { storeHolidayService } from '@/services/storeHolidayService';
import type { ActiveOrdersSummary } from '@/types/storeHoliday';
import { adminOrderSettingsService } from '@/services/adminOrderSettingsService';
import { storeConfigurationService, type StoreConfiguration } from '@/services/storeConfigurationService';
import AddressLocationPicker, { type ResolvedMapAddress } from '@/features/account/components/AddressLocationPicker';
import { indonesiaRegionService, type RegionOption } from '@/features/checkout/services/indonesiaRegionService';
import {
  Loader2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

const normalizeRegion = (name: string) => {
  return name
    .toLowerCase()
    .replace(/,\s*(indonesia|indonesian archipelago).*$/i, '')
    .replace(/^(special region of|special capital region of|province of)\s+/i, '')
    .replace(/\s+province$/i, '')
    .replace(/^daerah khusus ibukota\s+/i, '')
    .replace(/^dki\s+/i, '')
    .replace(/^(kabupaten administrasi|kabupaten|kota administrasi|kota|provinsi)\s+/i, '')
    .replace(/[.,_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const matchRegion = (options: RegionOption[], candidate: string) => {
  const norm = normalizeRegion(candidate);
  return options.find((item) => normalizeRegion(item.name) === norm)
    ?? options.find((item) => {
      const itemNorm = normalizeRegion(item.name);
      return (itemNorm.length > 3 && norm.includes(itemNorm)) || (norm.length > 3 && itemNorm.includes(norm));
    });
};

export default function PengaturanTokoPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  const [isHoliday, setIsHoliday] = useState(false);
  const [activeOrdersSummary, setActiveOrdersSummary] = useState<ActiveOrdersSummary | null>(null);
  const [message, setMessage] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [autoCancelHours, setAutoCancelHours] = useState('24');
  const [savingAutoCancel, setSavingAutoCancel] = useState(false);
  const [configuration, setConfiguration] = useState<StoreConfiguration>({
    email_new_order_enabled: true, email_payment_enabled: true, email_status_enabled: true,
    email_cancellation_enabled: true, store_name: 'Masga Printing', store_address: '',
    origin_city: 'Bandung', origin_province: 'Jawa Barat', origin_postal_code: '40135',
    origin_latitude: null, origin_longitude: null, admin_notification_email: '',
    enabled_couriers: ['jne', 'pos', 'anteraja', 'sicepat', 'jnt'],
    enabled_payment_methods: ['qris', 'va'], enabled_payment_banks: ['bca', 'bni', 'bri', 'mandiri'],
  });
  const [savingConfiguration, setSavingConfiguration] = useState(false);
  const [showStoreMap, setShowStoreMap] = useState(false);

  const [provinces, setProvinces] = useState<RegionOption[]>([]);
  const [cities, setCities] = useState<RegionOption[]>([]);
  const [districts, setDistricts] = useState<RegionOption[]>([]);
  const [postalCodes, setPostalCodes] = useState<string[]>([]);
  const [provinceId, setProvinceId] = useState('');
  const [cityId, setCityId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [regionLoading, setRegionLoading] = useState(false);
  const [regionError, setRegionError] = useState('');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/officemsga/login');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return;
    let active = true;

    Promise.all([storeHolidayService.getAdminSettings(), adminOrderSettingsService.get()]).then(([response, cancelResponse]) => {
      if (!active) return;
      if (response.success && response.data) {
        const data = response.data;
        setIsHoliday(data.is_holiday);
        setActiveOrdersSummary(data.active_orders_summary ?? null);
        setMessage(data.holiday_message || '');
        setStart(data.holiday_start?.slice(0, 16) || '');
        setEnd(data.holiday_end?.slice(0, 16) || '');
      } else {
        setError(response.error || 'Gagal memuat pengaturan toko.');
      }
      if (cancelResponse.success && cancelResponse.data) setAutoCancelHours(String(cancelResponse.data.auto_cancel_hours));
      else setError((current) => current || cancelResponse.error || 'Pengaturan pembatalan otomatis gagal dimuat.');
      setLoading(false);
    });
    storeConfigurationService.get().then(async (result) => {
      if (!active) return;
      if (result.success && result.data) {
        setConfiguration((current) => ({ ...current, ...result.data }));
        try {
          const provs = await indonesiaRegionService.getProvinces();
          if (!active) return;
          setProvinces(provs);
          if (result.data.origin_province) {
            const foundProv = matchRegion(provs, result.data.origin_province);
            if (foundProv) {
              setProvinceId(foundProv.id);
              const cityList = await indonesiaRegionService.getRegencies(foundProv.id);
              if (!active) return;
              setCities(cityList);
              if (result.data.origin_city) {
                const foundCity = matchRegion(cityList, result.data.origin_city);
                if (foundCity) {
                  setCityId(foundCity.id);
                  const distList = await indonesiaRegionService.getDistricts(foundCity.id);
                  if (!active) return;
                  setDistricts(distList);
                }
              }
            }
          }
        } catch {
          // ignore region fetch error on initial load
        }
      } else {
        setError((current) => current || result.error || 'Pengaturan toko gagal dimuat.');
      }
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin]);

  const handleRefresh = async () => {
    setLoading(true);
    setError('');
    const [response, cancelResponse] = await Promise.all([storeHolidayService.getAdminSettings(), adminOrderSettingsService.get()]);
    if (response.success && response.data) {
      const data = response.data;
      setIsHoliday(data.is_holiday);
      setActiveOrdersSummary(data.active_orders_summary ?? null);
      setMessage(data.holiday_message || '');
      setStart(data.holiday_start?.slice(0, 16) || '');
      setEnd(data.holiday_end?.slice(0, 16) || '');
    } else {
      setError(response.error || 'Gagal memuat pengaturan toko.');
    }
    if (cancelResponse.success && cancelResponse.data) setAutoCancelHours(String(cancelResponse.data.auto_cancel_hours));
    else setError((current) => current || cancelResponse.error || 'Pengaturan pembatalan otomatis gagal dimuat.');
    setLoading(false);
  };

  const handleSaveAutoCancel = async () => {
    setSavingAutoCancel(true); setError(''); setSuccess('');
    const response = await adminOrderSettingsService.update(Number(autoCancelHours));
    if (response.success) setSuccess('Batas waktu pembatalan otomatis disimpan.');
    else setError(response.error || 'Pengaturan gagal disimpan.');
    setSavingAutoCancel(false);
  };

  const handleSaveConfiguration = async () => {
    setSavingConfiguration(true); setError(''); setSuccess('');
    const response = await storeConfigurationService.update(configuration);
    if (response.success && response.data) {
      setConfiguration(response.data);
      setSuccess('Alamat toko, layanan, dan email berhasil disimpan.');
    } else setError(response.error || 'Pengaturan toko gagal disimpan.');
    setSavingConfiguration(false);
  };

  const toggleValue = (key: 'enabled_couriers' | 'enabled_payment_methods' | 'enabled_payment_banks', value: string) => {
    setConfiguration((current) => ({ ...current, [key]: current[key].includes(value)
      ? current[key].filter((item) => item !== value) : [...current[key], value] }));
  };

  const applyStoreMapAddress = async (address: ResolvedMapAddress) => {
    setConfiguration((current) => ({
      ...current,
      store_address: address.full_address || current.store_address,
      origin_city: address.city || current.origin_city,
      origin_province: address.province || current.origin_province,
      origin_postal_code: address.postal_code || current.origin_postal_code,
      origin_latitude: address.latitude,
      origin_longitude: address.longitude,
    }));

    if (address.province) {
      try {
        setRegionLoading(true);
        const provs = provinces.length ? provinces : await indonesiaRegionService.getProvinces();
        setProvinces(provs);
        const p = matchRegion(provs, address.province);
        if (p) {
          setProvinceId(p.id);
          const cityList = await indonesiaRegionService.getRegencies(p.id);
          setCities(cityList);
          const c = address.city ? matchRegion(cityList, address.city) : null;
          if (c) {
            setCityId(c.id);
            const distList = await indonesiaRegionService.getDistricts(c.id);
            setDistricts(distList);
            const d = address.district ? matchRegion(distList, address.district) : null;
            if (d) {
              setDistrictId(d.id);
              const codes = await indonesiaRegionService.getPostalCodes(d.id);
              setPostalCodes(codes);
            }
          }
        }
      } catch {
        // ignore
      } finally {
        setRegionLoading(false);
      }
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    const response = await storeHolidayService.updateSettings({
      is_holiday: isHoliday,
      holiday_message: message.trim() || null,
      holiday_start: start ? new Date(start).toISOString() : null,
      holiday_end: end ? new Date(end).toISOString() : null,
    });

    if (response.success && response.data) {
      setSuccess('Pengaturan toko berhasil disimpan.');
    } else {
      setError(response.error || 'Gagal menyimpan pengaturan.');
    }

    setSaving(false);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="w-7 h-7 animate-spin text-[#1677FF]" />
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) return null;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 sm:p-6 lg:p-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#0F172A] sm:text-2xl">Pengaturan toko</h1>
        <p className="mt-1 text-sm text-[#64748B]">Atur jam operasional toko dan batas waktu pembayaran.</p>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold text-[#0F172A]">Pembatalan otomatis</h2>
            <p className="mt-1 text-xs leading-5 text-[#64748B]">Batalkan pesanan yang belum dibayar setelah melewati batas waktu ini. Masukkan nilai 1–168 jam.</p>
          </div>
          <div className="flex w-full items-end gap-2 sm:w-auto">
            <label className="flex-1 space-y-1.5 text-xs font-medium text-[#334155] sm:w-36">Batas waktu (jam)<input type="number" min="1" max="168" value={autoCancelHours} onChange={(event) => setAutoCancelHours(event.target.value)} className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm focus:border-[#1677FF] focus:outline-none" /></label>
            <button type="button" onClick={() => void handleSaveAutoCancel()} disabled={savingAutoCancel || !autoCancelHours || Number(autoCancelHours) < 1 || Number(autoCancelHours) > 168} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#1677FF] px-3 text-xs font-medium text-white hover:bg-[#0F6AF0] disabled:opacity-50"><Save className="h-4 w-4" />{savingAutoCancel ? 'Menyimpan…' : 'Simpan'}</button>
          </div>
        </div>
      </section>

      <section className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
        <div><h2 className="text-sm font-semibold text-[#0F172A]">Alamat dan layanan toko</h2><p className="mt-1 text-xs text-[#64748B]">Alamat asal ini dipakai untuk informasi dan perhitungan pengiriman.</p></div>
        
        {regionError && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{regionError}</span>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-xs font-medium text-[#334155] sm:col-span-2">
            Nama Toko
            <input
              value={configuration.store_name || ''}
              onChange={(event) => setConfiguration((current) => ({ ...current, store_name: event.target.value }))}
              placeholder="Contoh: Masga Printing"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none focus:border-[#1677FF]"
            />
          </label>

          <label className="space-y-1 text-xs font-medium text-[#334155]">
            Provinsi
            <select
              value={provinceId}
              disabled={regionLoading || provinces.length === 0}
              onChange={async (e) => {
                const selected = provinces.find((p) => p.id === e.target.value);
                setProvinceId(e.target.value);
                setCityId('');
                setDistrictId('');
                setCities([]);
                setDistricts([]);
                setPostalCodes([]);
                setConfiguration((prev) => ({
                  ...prev,
                  origin_province: selected?.name || '',
                  origin_city: '',
                  origin_postal_code: '',
                }));
                if (!selected) return;
                setRegionLoading(true);
                try {
                  const res = await indonesiaRegionService.getRegencies(selected.id);
                  setCities(res);
                } catch {
                  setRegionError('Daftar kota gagal dimuat.');
                } finally {
                  setRegionLoading(false);
                }
              }}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1677FF] disabled:bg-slate-50 cursor-pointer"
            >
              <option value="">Pilih Provinsi</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-[#334155]">
            Kota / Kabupaten
            <select
              value={cityId}
              disabled={!provinceId || regionLoading}
              onChange={async (e) => {
                const selected = cities.find((c) => c.id === e.target.value);
                setCityId(e.target.value);
                setDistrictId('');
                setDistricts([]);
                setPostalCodes([]);
                setConfiguration((prev) => ({
                  ...prev,
                  origin_city: selected?.name || '',
                  origin_postal_code: '',
                }));
                if (!selected) return;
                setRegionLoading(true);
                try {
                  const res = await indonesiaRegionService.getDistricts(selected.id);
                  setDistricts(res);
                } catch {
                  setRegionError('Daftar kecamatan gagal dimuat.');
                } finally {
                  setRegionLoading(false);
                }
              }}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1677FF] disabled:bg-slate-50 cursor-pointer"
            >
              <option value="">{provinceId ? 'Pilih Kota / Kabupaten' : 'Pilih provinsi dahulu'}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-[#334155]">
            Kecamatan
            <select
              value={districtId}
              disabled={!cityId || regionLoading}
              onChange={async (e) => {
                setDistrictId(e.target.value);
                if (!e.target.value) return;
                try {
                  const codes = await indonesiaRegionService.getPostalCodes(e.target.value);
                  setPostalCodes(codes);
                  if (codes.length === 1) {
                    setConfiguration((prev) => ({ ...prev, origin_postal_code: codes[0] }));
                  }
                } catch {
                  // ignore
                }
              }}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1677FF] disabled:bg-slate-50 cursor-pointer"
            >
              <option value="">{cityId ? 'Pilih Kecamatan' : 'Pilih kota/kabupaten dahulu'}</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-medium text-[#334155]">
            Kode Pos
            {postalCodes.length > 0 ? (
              <select
                value={configuration.origin_postal_code || ''}
                onChange={(e) => setConfiguration((prev) => ({ ...prev, origin_postal_code: e.target.value }))}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#1677FF] cursor-pointer"
              >
                <option value="">Pilih Kode Pos</option>
                {postalCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={configuration.origin_postal_code || ''}
                onChange={(e) => setConfiguration((prev) => ({ ...prev, origin_postal_code: e.target.value }))}
                placeholder="Contoh: 40135"
                className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none focus:border-[#1677FF]"
              />
            )}
          </label>

          <label className="space-y-1 text-xs font-medium text-[#334155] sm:col-span-2">
            Alamat Lengkap Toko
            <textarea
              rows={2}
              value={configuration.store_address || ''}
              onChange={(event) => setConfiguration((current) => ({ ...current, store_address: event.target.value }))}
              placeholder="Nama jalan, nomor bangunan, RT/RW, kelurahan"
              className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none focus:border-[#1677FF]"
            />
          </label>
        </div>
        <div className="space-y-3"><button type="button" onClick={() => setShowStoreMap((open) => !open)} className="min-h-10 rounded-lg border border-[#CBD5E1] px-3 text-sm font-medium text-[#334155] hover:bg-[#F8FAFC]">{showStoreMap ? 'Tutup peta' : 'Pilih alamat dari peta'}</button>{showStoreMap && <AddressLocationPicker latitude={configuration.origin_latitude || '-6.9175'} longitude={configuration.origin_longitude || '107.6191'} onResolved={applyStoreMapAddress} />}</div>
        <div className="grid gap-4 md:grid-cols-3">
          {([[ 'enabled_couriers', 'Kurir', [['jne','JNE'],['pos','POS Indonesia'],['anteraja','AnterAja'],['sicepat','SiCepat'],['jnt','J&T']] ], ['enabled_payment_methods','Metode pembayaran',[['qris','QRIS'],['va','Virtual account']]], ['enabled_payment_banks','Bank',[['bca','BCA'],['bni','BNI'],['bri','BRI'],['mandiri','Mandiri']]]] as const).map(([key, title, options]) => <fieldset key={key} className="space-y-2"><legend className="text-xs font-semibold text-[#334155]">{title}</legend>{options.map(([value,label]) => <label key={value} className="flex items-center gap-2 text-sm text-[#475569]"><input type="checkbox" checked={configuration[key].includes(value)} onChange={() => toggleValue(key, value)} />{label}</label>)}</fieldset>)}
        </div>
        <div className="border-t border-[#E2E8F0] pt-4"><h3 className="text-sm font-semibold text-[#0F172A]">Email otomatis</h3><p className="mt-1 text-xs text-[#64748B]">Pilih alamat admin penerima notifikasi dan atur email otomatis pelanggan.</p><label className="mt-3 block max-w-xl space-y-1 text-xs font-medium text-[#334155]">Email admin untuk notifikasi pesanan<input type="email" value={configuration.admin_notification_email || ''} onChange={(event) => setConfiguration((current) => ({ ...current, admin_notification_email: event.target.value }))} placeholder="admin@tokomu.id" className="w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 text-sm" /></label><div className="mt-3 grid gap-2 sm:grid-cols-2">{([[ 'email_new_order_enabled','Konfirmasi pesanan baru'],['email_payment_enabled','Pembayaran terverifikasi'],['email_status_enabled','Perubahan status pesanan'],['email_cancellation_enabled','Pesanan dibatalkan']] as const).map(([key,label]) => <label key={key} className="flex items-center gap-2 rounded-lg bg-[#F8FAFC] p-3 text-sm text-[#334155]"><input type="checkbox" checked={configuration[key]} onChange={(event) => setConfiguration((current) => ({ ...current, [key]: event.target.checked }))} />{label}</label>)}</div><p className="mt-3 text-xs text-[#64748B]">Alamat admin ini menentukan penerima notifikasi. Server SMTP tetap perlu diaktifkan di server.</p></div>
        <button type="button" onClick={() => void handleSaveConfiguration()} disabled={savingConfiguration || !configuration.enabled_couriers.length || !configuration.enabled_payment_methods.length} className="inline-flex min-h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#1677FF] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0F6AF0] disabled:opacity-50 cursor-pointer"><Save className="h-4 w-4" />{savingConfiguration ? 'Menyimpan…' : 'Simpan Pengaturan Toko'}</button>
      </section>

      {error && (
        <div className="flex gap-2 p-4 rounded-xl bg-red-50 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex gap-2 p-4 rounded-xl bg-emerald-50 text-emerald-700 text-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          {success}
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Status operasional</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Tentukan apakah toko menerima pesanan baru.
            </p>
          </div>

          <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${
            isHoliday
              ? 'bg-red-50 text-red-700'
              : 'bg-emerald-50 text-emerald-700'
          }`}>
            {isHoliday ? 'Toko Libur' : 'Toko Buka'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsHoliday(!isHoliday)}
          className={`w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-bold transition ${
            isHoliday
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
        >
          {isHoliday ? 'Aktifkan Toko Kembali' : 'Aktifkan Mode Libur'}
        </button>

        <p className="text-xs text-[#64748B]">
          {isHoliday
            ? 'Toko akan ditandai libur dan checkout pesanan baru dibatasi.'
            : 'Toko dalam kondisi buka dan dapat menerima pesanan baru.'}
        </p>

        {activeOrdersSummary && (
          <div className="pt-3 border-t border-[#E2E8F0]">
            <p className="text-xs font-semibold text-[#334155] mb-2">
              Ringkasan Pesanan Aktif Saat Ini ({activeOrdersSummary.total_active} pesanan)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2">
                <span className="text-[#64748B] block">Belum Bayar</span>
                <span className="font-bold text-[#0F172A]">{activeOrdersSummary.unpaid}</span>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2">
                <span className="text-[#64748B] block">Perlu Diproses</span>
                <span className="font-bold text-[#1677FF]">{activeOrdersSummary.needs_processing}</span>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2">
                <span className="text-[#64748B] block">Dikemas</span>
                <span className="font-bold text-[#0F172A]">{activeOrdersSummary.packaging}</span>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2">
                <span className="text-[#64748B] block">Dikirim</span>
                <span className="font-bold text-[#0F172A]">{activeOrdersSummary.shipping}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 space-y-5">
        <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">Jadwal libur</h2>
          <p className="text-xs text-[#64748B] mt-1">
            Atur pesan dan periode libur yang akan diinformasikan kepada pembeli.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-[#334155]">
            Pesan untuk Pembeli
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={255}
            rows={3}
            placeholder="Contoh: Toko sedang libur sementara. Pesanan akan diproses kembali setelah toko buka."
            className="w-full border border-[#CBD5E1] rounded-xl p-3 text-sm outline-none focus:border-[#1677FF]"
          />
          <p className="text-right text-xs text-[#94A3B8]">
            {message.length}/255 karakter
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#334155]">
              Tanggal Mulai Libur
            </label>
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-xl p-3 text-sm outline-none focus:border-[#1677FF]"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-[#334155]">
              Tanggal Selesai Libur
            </label>
            <input
              type="datetime-local"
              value={end}
              min={start || undefined}
              onChange={(e) => setEnd(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-xl p-3 text-sm outline-none focus:border-[#1677FF]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:justify-start">
        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#334155] hover:bg-slate-50 disabled:opacity-50 sm:w-auto cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Muat Ulang
        </button>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving || (start !== '' && end !== '' && end < start)}
          className="flex w-full items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] text-white text-sm font-bold disabled:opacity-50 sm:w-auto cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </main>
  );
}
