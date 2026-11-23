
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { storeHolidayService } from '@/services/storeHolidayService';
import { StoreHolidayStatus } from '@/types/storeHoliday';
import {
  CalendarDays,
  Store,
  Loader2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export default function PengaturanTokoPage() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, isLoading: authLoading } = useAuth();

  const [settings, setSettings] = useState<StoreHolidayStatus | null>(null);
  const [isHoliday, setIsHoliday] = useState(false);
  const [message, setMessage] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !isAdmin)) {
      router.push('/officemsga/login');
    }
  }, [authLoading, isAuthenticated, isAdmin, router]);

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return;
    let active = true;

    storeHolidayService.getAdminSettings().then((response) => {
      if (!active) return;
      if (response.success && response.data) {
        const data = response.data;
        setSettings(data);
        setIsHoliday(data.is_holiday);
        setMessage(data.holiday_message || '');
        setStart(data.holiday_start?.slice(0, 16) || '');
        setEnd(data.holiday_end?.slice(0, 16) || '');
      } else {
        setError(response.error || 'Gagal memuat pengaturan toko.');
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated, isAdmin]);

  const handleRefresh = async () => {
    setLoading(true);
    setError('');
    const response = await storeHolidayService.getAdminSettings();
    if (response.success && response.data) {
      const data = response.data;
      setSettings(data);
      setIsHoliday(data.is_holiday);
      setMessage(data.holiday_message || '');
      setStart(data.holiday_start?.slice(0, 16) || '');
      setEnd(data.holiday_end?.slice(0, 16) || '');
    } else {
      setError(response.error || 'Gagal memuat pengaturan toko.');
    }
    setLoading(false);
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
      setSettings(response.data);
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
    <div className="max-w-5xl p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <div className="flex items-center gap-2 text-[#1677FF] text-xs font-bold mb-2">
          <Store className="w-4 h-4" />
          PENGELOLAAN TOKO
        </div>
        <h1 className="text-2xl font-bold text-[#0F172A]">
          Pengaturan Toko Libur
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Atur status operasional dan jadwal libur toko Masga Printing.
        </p>
      </div>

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

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#0F172A]">Status Operasional Toko</h2>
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
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-bold text-[#0F172A]">Informasi Libur</h2>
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

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <CalendarDays className="w-5 h-5 text-[#1677FF]" />
          <h2 className="font-bold text-[#0F172A]">Ringkasan Pesanan Aktif</h2>
        </div>
        <p className="text-sm text-[#64748B]">
          Ringkasan pesanan aktif akan ditampilkan jika disediakan oleh backend.
        </p>
        <pre className="mt-3 text-xs text-[#64748B] whitespace-pre-wrap">
          {JSON.stringify(settings?.active_orders_summary ?? {}, null, 2)}
        </pre>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[#CBD5E1] text-sm font-semibold text-[#334155] hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className="w-4 h-4" />
          Muat Ulang
        </button>

        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving || (start !== '' && end !== '' && end < start)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#1677FF] hover:bg-[#0F6AF0] text-white text-sm font-bold disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </div>
    </div>
  );
}
