'use client';

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Camera, Loader2, Save, UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Profile, profileService } from '@/services/profileService';

export default function ProfilePage() {
  const router = useRouter();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!token) return;
    const response = await profileService.get(token);
    if (response.success && response.data) {
      setProfile(response.data);
      setName(response.data.name);
      setPhone(response.data.phone ?? '');
      setError(null);
    } else {
      setError(response.error || 'Profil gagal dimuat.');
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace('/login?redirect=/profil');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated && token) void Promise.resolve().then(loadProfile);
  }, [isAuthenticated, token, loadProfile]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    const response = await profileService.update(token, { name: name.trim(), phone: phone.trim() || null });
    if (response.success) {
      setNotice('Profil berhasil diperbarui.');
      await loadProfile();
    } else {
      setError(response.error || 'Profil gagal diperbarui.');
    }
    setSaving(false);
  };

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0];
    event.target.value = '';
    if (!photo || !token) return;
    setPhotoBusy(true);
    setError(null);
    setNotice(null);
    const response = await profileService.uploadPhoto(token, photo);
    if (response.success) {
      setNotice('Foto profil berhasil diunggah.');
      await loadProfile();
    } else {
      setError(response.error || 'Foto profil gagal diunggah. Pastikan format, ukuran, dan konfigurasi Cloudinary valid.');
    }
    setPhotoBusy(false);
  };

  const handlePhotoDelete = async () => {
    if (!token) return;
    setPhotoBusy(true);
    setError(null);
    setNotice(null);
    const response = await profileService.deletePhoto(token);
    if (response.success) {
      setNotice('Foto profil berhasil dihapus.');
      await loadProfile();
    } else {
      setError(response.error || 'Foto profil gagal dihapus.');
    }
    setPhotoBusy(false);
  };

  if (authLoading || loading) {
    return <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-[#64748B]"><Loader2 className="h-5 w-5 animate-spin text-[#1677FF]" />Memuat profil...</div>;
  }

  if (!isAuthenticated || !profile) return null;

  return (
    <section className="mx-auto min-h-[70vh] w-full max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A]">Profil Saya</h1>
        <p className="mt-1 text-sm text-[#64748B]">Data profil dan foto tersimpan melalui backend Masga.</p>
      </div>

      {error && <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}

      <div className="grid gap-6 md:grid-cols-[240px_1fr]">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm">
          <div className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#EAF4FF] text-[#1677FF]">
            {profile.profile_photo_url
              ? <Image src={profile.profile_photo_url} alt="Foto profil" fill unoptimized sizes="112px" className="object-cover" />
              : <UserRound className="h-12 w-12" />}
          </div>
          <p className="truncate font-semibold text-[#0F172A]">{profile.name}</p>
          <p className="mt-1 text-xs text-[#64748B]">{profile.email}</p>
          <label className={`mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1677FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F6AF0] ${photoBusy ? 'pointer-events-none opacity-60' : ''}`}>
            {photoBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            {profile.profile_photo_url ? 'Ganti Foto' : 'Unggah Foto'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={handlePhotoChange} disabled={photoBusy} />
          </label>
          {profile.profile_photo_url && <button type="button" onClick={handlePhotoDelete} disabled={photoBusy} className="mt-3 block w-full text-sm text-red-600 hover:underline disabled:opacity-50">Hapus foto</button>}
          <p className="mt-3 text-[11px] leading-relaxed text-[#64748B]">JPG, PNG, atau WEBP. Maksimal 2 MB, dimensi 50–2000 px.</p>
        </div>

        <form onSubmit={handleSave} className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium text-[#334155]">Nama</label>
            <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15" />
          </div>
          <div>
            <label htmlFor="profile-email" className="mb-1.5 block text-sm font-medium text-[#334155]">Email</label>
            <input id="profile-email" value={profile.email} readOnly className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-sm text-[#64748B]" />
          </div>
          <div>
            <label htmlFor="profile-phone" className="mb-1.5 block text-sm font-medium text-[#334155]">Nomor telepon</label>
            <input id="profile-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="08xxxxxxxxxx" maxLength={20} className="w-full rounded-xl border border-[#CBD5E1] px-3 py-2.5 text-sm outline-none focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/15" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
            <p className="text-xs text-[#64748B]">{profile.addresses_count} alamat tersimpan · {profile.email_verified ? 'Email terverifikasi' : 'Email belum terverifikasi'}</p>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#1677FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0F6AF0] disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan perubahan
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
