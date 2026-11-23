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
}

const inputClassName = 'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1677FF] focus:ring-4 focus:ring-blue-100';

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
}: ProfileSettingsProps) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [errors, setErrors] = useState<ProfileFieldErrors>({});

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
    <section aria-labelledby="profile-section-title" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-4 sm:px-7 sm:py-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1677FF]">Informasi akun</p>
        <h2 id="profile-section-title" className="mt-1 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
          Pengaturan profil
        </h2>
        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">
          Pastikan data kontak selalu aktif untuk informasi pesanan.
        </p>
      </div>

      <div className="grid min-w-0 gap-4 p-4 sm:gap-6 sm:p-7 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-row items-center gap-3 overflow-hidden rounded-2xl bg-[#F4F9FF] p-3 sm:gap-4 sm:p-4 lg:flex-col lg:items-center lg:justify-center lg:p-6">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-[#1677FF] ring-4 ring-white sm:h-24 sm:w-24">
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
              <UserRound aria-hidden="true" className="h-10 w-10" />
            )}
          </div>
          <div className="min-w-0 flex-1 lg:text-center">
            <p className="truncate font-semibold text-slate-900">{profile.name}</p>
            <p className="mt-1 truncate text-xs text-slate-500">{profile.email}</p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#1264D8] transition hover:bg-blue-50 focus-within:ring-4 focus-within:ring-blue-100">
              {photoBusy ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Camera aria-hidden="true" className="h-4 w-4" />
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
                className="ml-3 text-xs font-medium text-red-600 hover:underline disabled:opacity-50 lg:ml-0 lg:mt-2 lg:block lg:w-full"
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

        <form onSubmit={handleSave} noValidate className="min-w-0 space-y-4 sm:space-y-5">
          <div>
            <label htmlFor="account-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Nama lengkap
            </label>
            <div className="relative">
              <UserRound aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="account-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'account-name-error' : undefined}
                className={`${inputClassName} pl-10`}
              />
            </div>
            {errors.name && <p id="account-name-error" className="mt-1.5 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="account-email" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Email
            </label>
            <div className="relative">
              <Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="account-email"
                type="email"
                value={profile.email}
                readOnly
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'account-email-error' : 'account-email-help'}
                className={`${inputClassName} cursor-not-allowed bg-slate-50 pl-10 text-slate-500`}
              />
            </div>
            <p id={errors.email ? 'account-email-error' : 'account-email-help'} className={`mt-1.5 text-xs ${errors.email ? 'text-red-600' : 'text-slate-500'}`}>
              {errors.email ?? 'Email tidak dapat diubah dari halaman ini.'}
            </p>
          </div>

          <div>
            <label htmlFor="account-phone" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Nomor telepon
            </label>
            <div className="relative">
              <Phone aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
                className={`${inputClassName} pl-10`}
              />
            </div>
            <p id={errors.phone ? 'account-phone-error' : 'account-phone-help'} className={`mt-1.5 text-xs ${errors.phone ? 'text-red-600' : 'text-slate-500'}`}>
              {errors.phone ?? 'Nomor Indonesia, contoh: 081234567890.'}
            </p>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-xs text-slate-500">
              <Check aria-hidden="true" className="h-4 w-4 text-emerald-600" />
              {profile.email_verified ? 'Email telah terverifikasi' : 'Email belum terverifikasi'}
            </p>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1677FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F6AF0] focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : (
                <Save aria-hidden="true" className="h-4 w-4" />
              )}
              {saving ? 'Menyimpan...' : 'Simpan profil'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
