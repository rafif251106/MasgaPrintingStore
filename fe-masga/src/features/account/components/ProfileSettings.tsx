'use client';

import Image from 'next/image';
import { ChangeEvent, FormEvent, useState } from 'react';
import { Camera, Check, LoaderCircle, Mail, Phone, Save, UserRound } from 'lucide-react';
import type { Profile } from '@/services/profileService';
import type { ProfileFieldErrors, ProfileInput } from '../types/account';
import { validateProfile } from '../validation';

interface ProfileSettingsProps {
  profile: Profile;
  saving: boolean;
  photoBusy: boolean;
  onSave: (input: ProfileInput) => Promise<void>;
  onUploadPhoto: (photo: File) => Promise<void>;
  onDeletePhoto: () => Promise<void>;
  onRequestVerification: () => Promise<boolean>;
  onVerifyEmail: (code: string) => Promise<boolean>;
}

const inputClassName = 'w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1677FF] focus:ring-4 focus:ring-blue-100 sm:rounded-xl sm:px-3.5 sm:py-2.5 sm:text-sm';

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('File tidak dapat dibaca sebagai gambar.'));
    };
    image.src = objectUrl;
  });
}

export default function ProfileSettings({
  profile,
  saving,
  photoBusy,
  onSave,
  onUploadPhoto,
  onDeletePhoto,
  onRequestVerification,
  onVerifyEmail,
}: ProfileSettingsProps) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [errors, setErrors] = useState<ProfileFieldErrors>({});
  const [verificationCode, setVerificationCode] = useState('');
  const [sendingCode, setSendingCode] = useState(false);
  const [verifyingCode, setVerifyingCode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);

  const requestCode = async () => {
    setSendingCode(true);
    if (await onRequestVerification()) setCodeSent(true);
    setSendingCode(false);
  };

  const verifyCode = async () => {
    if (!/^\d{6}$/.test(verificationCode)) return;
    setVerifyingCode(true);
    if (await onVerifyEmail(verificationCode)) { setCodeSent(false); setVerificationCode(''); }
    setVerifyingCode(false);
  };

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!photo) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
      setErrors((current) => ({ ...current, photo: 'Gunakan foto JPG, PNG, atau WEBP.' }));
      return;
    }
    if (photo.size > 2 * 1024 * 1024) {
      setErrors((current) => ({ ...current, photo: 'Ukuran foto maksimal 2 MB.' }));
      return;
    }
    try {
      const { width, height } = await getImageDimensions(photo);
      if (width < 50 || height < 50 || width > 2000 || height > 2000) {
        setErrors((current) => ({
          ...current,
          photo: 'Dimensi foto harus minimal 50×50 dan maksimal 2000×2000 piksel.',
        }));
        return;
      }
    } catch (error) {
      setErrors((current) => ({
        ...current,
        photo: error instanceof Error ? error.message : 'Foto tidak dapat dibaca.',
      }));
      return;
    }

    setErrors((current) => ({ ...current, photo: undefined }));
    await onUploadPhoto(photo);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateProfile(
      { name: name.trim(), phone: phone.trim() || null },
      profile.email,
    );
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    await onSave({ name: name.trim(), phone: phone.trim() || null });
  };

  return (
    <section aria-labelledby="profile-section-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
      <div className="border-b border-slate-100 px-3.5 py-3 sm:px-7 sm:py-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1677FF] sm:text-xs sm:tracking-[0.16em]">Informasi akun</p>
        <h2 id="profile-section-title" className="mt-1 text-base font-bold tracking-tight text-slate-900 sm:text-xl">
          Pengaturan profil
        </h2>
        <p className="mt-1 text-[11px] leading-4 text-slate-500 sm:text-sm sm:leading-6">
          Pastikan data kontak selalu aktif untuk informasi pesanan.
        </p>
      </div>

      <div className="grid min-w-0 gap-3 p-3 sm:gap-6 sm:p-7 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-row items-center gap-2.5 overflow-hidden rounded-xl bg-[#F4F9FF] p-2.5 sm:gap-4 sm:rounded-2xl sm:p-4 lg:flex-col lg:items-center lg:justify-center lg:p-6">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-[#1677FF] ring-2 ring-white sm:h-24 sm:w-24 sm:ring-4">
            {profile.profile_photo_url ? (
              <Image
                src={profile.profile_photo_url}
                alt={`Foto profil ${profile.name}`}
                fill
                unoptimized
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <UserRound aria-hidden="true" className="h-6 w-6 sm:h-10 sm:w-10" />
            )}
          </div>
          <div className="min-w-0 flex-1 lg:text-center">
            <p className="truncate text-xs font-semibold text-slate-900 sm:text-sm">{profile.name}</p>
            <p className="mt-0.5 truncate text-[10px] text-slate-500 sm:mt-1 sm:text-xs">{profile.email}</p>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-[#1264D8] transition hover:bg-blue-50 focus-within:ring-4 focus-within:ring-blue-100 sm:mt-3 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs">
              {photoBusy ? (
                <LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
              ) : (
                <Camera aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              )}
              {profile.profile_photo_url ? 'Ganti foto' : 'Unggah foto'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={handlePhotoChange}
                disabled={photoBusy}
              />
            </label>
            {profile.profile_photo_url && (
              <button
                type="button"
                onClick={() => void onDeletePhoto()}
                disabled={photoBusy}
                className="ml-2 text-[10px] font-medium text-red-600 hover:underline disabled:opacity-50 sm:ml-3 sm:text-xs lg:ml-0 lg:mt-2 lg:block lg:w-full"
              >
                Hapus foto
              </button>
            )}
            <p className="mt-2 hidden text-[11px] leading-5 text-slate-500 lg:block">
              JPG, PNG, WEBP · Maks. 2 MB
            </p>
          </div>
          {errors.photo && <p role="alert" className="min-w-0 break-words text-xs text-red-600">{errors.photo}</p>}
        </aside>

        <form onSubmit={handleSave} noValidate className="min-w-0 space-y-3 sm:space-y-5">
          <div>
            <label htmlFor="account-name" className="mb-1 block text-xs font-semibold text-slate-700 sm:mb-1.5 sm:text-sm">
              Nama lengkap
            </label>
            <div className="relative">
              <UserRound aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:left-3.5 sm:h-4 sm:w-4" />
              <input
                id="account-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'account-name-error' : undefined}
                className={`${inputClassName} pl-9 sm:pl-10`}
              />
            </div>
            {errors.name && <p id="account-name-error" className="mt-1.5 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="account-email" className="mb-1 block text-xs font-semibold text-slate-700 sm:mb-1.5 sm:text-sm">
              Email
            </label>
            <div className="relative">
              <Mail aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:left-3.5 sm:h-4 sm:w-4" />
              <input
                id="account-email"
                type="email"
                value={profile.email}
                readOnly
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'account-email-error' : 'account-email-help'}
                className={`${inputClassName} cursor-not-allowed bg-slate-50 pl-9 text-slate-500 sm:pl-10`}
              />
            </div>
            <p id={errors.email ? 'account-email-error' : 'account-email-help'} className={`mt-1 text-[10px] sm:mt-1.5 sm:text-xs ${errors.email ? 'text-red-600' : 'text-slate-500'}`}>
              {errors.email ?? 'Email tidak dapat diubah dari halaman ini.'}
            </p>
          </div>

          <div>
            <label htmlFor="account-phone" className="mb-1 block text-xs font-semibold text-slate-700 sm:mb-1.5 sm:text-sm">
              Nomor telepon
            </label>
            <div className="relative">
              <Phone aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 sm:left-3.5 sm:h-4 sm:w-4" />
              <input
                id="account-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                placeholder="081234567890"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                maxLength={20}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'account-phone-error' : 'account-phone-help'}
                className={`${inputClassName} pl-9 sm:pl-10`}
              />
            </div>
            <p id={errors.phone ? 'account-phone-error' : 'account-phone-help'} className={`mt-1 text-[10px] sm:mt-1.5 sm:text-xs ${errors.phone ? 'text-red-600' : 'text-slate-500'}`}>
              {errors.phone ?? 'Nomor Indonesia, contoh: 081234567890.'}
            </p>
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-5">
            <p className="flex items-center gap-1.5 text-[10px] text-slate-500 sm:text-xs">
              {profile.email_verified ? <Check aria-hidden="true" className="h-3.5 w-3.5 text-emerald-600 sm:h-4 sm:w-4" /> : <Mail aria-hidden="true" className="h-3.5 w-3.5 text-amber-600 sm:h-4 sm:w-4" />}
              {profile.email_verified ? 'Email telah terverifikasi' : 'Email belum terverifikasi'}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-[#1677FF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0F6AF0] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-11 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              {saving ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Save aria-hidden="true" className="h-4 w-4" />
              )}
              {saving ? 'Menyimpan...' : 'Simpan profil'}
            </button>
          </div>
          {!profile.email_verified && <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-3 sm:p-4"><p className="text-xs leading-5 text-amber-900">Verifikasi memakai kode 6 digit yang dikirim ke <strong>{profile.email}</strong>. Kode berlaku 10 menit.</p><div className="flex flex-col gap-2 sm:flex-row"><button type="button" onClick={() => void requestCode()} disabled={sendingCode} className="min-h-10 rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-900 disabled:opacity-50">{sendingCode ? 'Mengirim kode…' : codeSent ? 'Kirim ulang kode' : 'Kirim kode verifikasi'}</button>{codeSent && <div className="flex min-w-0 flex-1 gap-2"><input aria-label="Kode verifikasi email 6 digit" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" className="min-w-0 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm tracking-[0.3em]" /><button type="button" onClick={() => void verifyCode()} disabled={verifyingCode || verificationCode.length !== 6} className="shrink-0 rounded-lg bg-[#1677FF] px-3 text-xs font-semibold text-white disabled:opacity-50">{verifyingCode ? 'Memeriksa…' : 'Verifikasi'}</button></div>}</div></div>}
        </form>
      </div>
    </section>
  );
}
