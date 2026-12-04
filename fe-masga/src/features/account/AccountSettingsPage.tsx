'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { profileService, type Profile } from '@/services/profileService';
import AccountSkeleton from './components/AccountSkeleton';
import AddressManager from './components/AddressManager';
import ProfileSettings from './components/ProfileSettings';
import ToastViewport, { ToastMessage } from './components/ToastViewport';
import { accountRepository, isAccountDemoMode } from './services/accountRepository';
import type { AddressInput, CustomerAddress, ProfileInput } from './types/account';
import { validateProfile } from './validation';

type SettingsTab = 'profile' | 'addresses';

export default function AccountSettingsPage() {
  const router = useRouter();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [addressBusy, setAddressBusy] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((tone: ToastMessage['tone'], message: string) => {
    setToast({ id: Date.now(), tone, message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const loadAccount = useCallback(async () => {
    if (!isAccountDemoMode && !token) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [nextProfile, nextAddresses] = await Promise.all([
        accountRepository.getProfile(token),
        accountRepository.getAddresses(token),
      ]);
      setProfile({ ...nextProfile, addresses_count: nextAddresses.length });
      setAddresses(nextAddresses);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Data akun gagal dimuat.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!isAccountDemoMode && !authLoading && !isAuthenticated) {
      router.replace('/login?redirect=/profil');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAccountDemoMode || (isAuthenticated && token)) {
      void Promise.resolve().then(loadAccount);
    }
  }, [isAuthenticated, loadAccount, token]);

  const handleSaveProfile = async (input: ProfileInput) => {
    if (!profile) return;
    const errors = validateProfile(input, profile.email);
    if (Object.keys(errors).length > 0) {
      showToast('error', errors.name || errors.phone || errors.email || 'Data profil tidak valid.');
      return;
    }

    setSavingProfile(true);
    try {
      const updatedProfile = await accountRepository.updateProfile(token, input);
      setProfile((current) => current
        ? { ...updatedProfile, addresses_count: current.addresses_count }
        : updatedProfile);
      showToast('success', 'Profil berhasil disimpan.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Profil gagal disimpan.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRequestVerification = async (): Promise<boolean> => {
    if (!token) return false;
    const response = await profileService.sendVerificationCode(token);
    if (!response.success) {
      showToast('error', response.error || 'Kode verifikasi gagal dikirim.');
      return false;
    }
    showToast('success', 'Kode verifikasi telah dikirim ke email Anda.');
    return true;
  };

  const handleVerifyEmail = async (code: string): Promise<boolean> => {
    if (!token) return false;
    const response = await profileService.verifyEmailCode(token, code);
    if (!response.success) {
      showToast('error', response.error || 'Kode verifikasi tidak valid atau kedaluwarsa.');
      return false;
    }
    setProfile((current) => current ? { ...current, email_verified: true } : current);
    showToast('success', 'Email berhasil diverifikasi.');
    return true;
  };

  const handleUploadPhoto = async (photo: File) => {
    setPhotoBusy(true);
    try {
      const updatedProfile = await accountRepository.uploadPhoto(token, photo);
      setProfile((current) => current
        ? { ...updatedProfile, addresses_count: current.addresses_count }
        : updatedProfile);
      showToast('success', 'Foto profil berhasil diperbarui.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Foto profil gagal diunggah.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleDeletePhoto = async () => {
    setPhotoBusy(true);
    try {
      const updatedProfile = await accountRepository.deletePhoto(token);
      setProfile((current) => current
        ? { ...updatedProfile, addresses_count: current.addresses_count }
        : updatedProfile);
      showToast('success', 'Foto profil berhasil dihapus.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Foto profil gagal dihapus.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleCreateAddress = async (input: AddressInput): Promise<boolean> => {
    setAddressBusy(true);
    try {
      const created = await accountRepository.createAddress(token, input);
      setAddresses((current) => [
        ...current.map((address) => created.is_default ? { ...address, is_default: false } : address),
        created,
      ]);
      setProfile((current) => current
        ? { ...current, addresses_count: current.addresses_count + 1 }
        : current);
      showToast('success', 'Alamat baru berhasil disimpan.');
      return true;
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Alamat gagal disimpan.');
      return false;
    } finally {
      setAddressBusy(false);
    }
  };

  const handleUpdateAddress = async (id: number, input: AddressInput): Promise<boolean> => {
    setAddressBusy(true);
    try {
      const updated = await accountRepository.updateAddress(token, id, input);
      setAddresses((current) => current.map((address) => {
        if (address.id === id) return updated;
        return updated.is_default ? { ...address, is_default: false } : address;
      }));
      showToast('success', 'Alamat berhasil diperbarui.');
      return true;
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Alamat gagal diperbarui.');
      return false;
    } finally {
      setAddressBusy(false);
    }
  };

  const handleDeleteAddress = async (id: number) => {
    setAddressBusy(true);
    try {
      const remaining = await accountRepository.deleteAddress(token, id);
      setAddresses(remaining);
      setProfile((current) => current
        ? { ...current, addresses_count: remaining.length }
        : current);
      showToast('success', 'Alamat berhasil dihapus.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Alamat gagal dihapus.');
    } finally {
      setAddressBusy(false);
    }
  };

  const handleSetDefault = async (id: number) => {
    setAddressBusy(true);
    try {
      const updated = await accountRepository.setDefaultAddress(token, id);
      setAddresses(updated);
      showToast('success', 'Alamat utama berhasil diperbarui.');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'Alamat utama gagal diperbarui.');
    } finally {
      setAddressBusy(false);
    }
  };

  if ((!isAccountDemoMode && authLoading) || loading) return <AccountSkeleton />;
  if (!isAccountDemoMode && !isAuthenticated) return null;

  return (
    <section className="min-h-[70vh] bg-[#F5F9FF]">
      <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-8">
        <div className="mb-4 sm:mb-7">
          <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1677FF] sm:text-[11px]">
            Akun Masga
          </div>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Profil & alamat
              </h1>
              <p className="mt-1 max-w-xl text-[11px] leading-4 text-slate-500 sm:text-sm sm:leading-6">
                Kelola informasi kontak dan alamat pengiriman dalam satu tempat.
              </p>
            </div>
            {isAccountDemoMode && (
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Mode demo · data tersimpan di browser
              </span>
            )}
          </div>
        </div>

        {loadError ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-700 shadow-sm">
            <p className="font-semibold">Data akun belum dapat dimuat.</p>
            <p className="mt-1">{loadError}</p>
            <button type="button" onClick={() => void loadAccount()} className="mt-4 rounded-full bg-[#1677FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F6AF0]">
              Coba lagi
            </button>
          </div>
        ) : profile ? (
          <>
            <div className="mb-3 flex w-full gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white p-1 shadow-sm sm:mb-5 sm:w-fit sm:gap-2 sm:rounded-2xl sm:p-1.5">
              <button
                type="button"
                aria-current={activeTab === 'profile' ? 'page' : undefined}
                onClick={() => setActiveTab('profile')}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold transition sm:min-h-10 sm:gap-2 sm:rounded-xl sm:px-4 sm:text-sm ${activeTab === 'profile' ? 'bg-[#EAF4FF] text-[#1264D8]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
              >
                <UserRound aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Profil
              </button>
              <button
                type="button"
                aria-current={activeTab === 'addresses' ? 'page' : undefined}
                onClick={() => setActiveTab('addresses')}
                className={`inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-semibold transition sm:min-h-10 sm:gap-2 sm:rounded-xl sm:px-4 sm:text-sm ${activeTab === 'addresses' ? 'bg-[#EAF4FF] text-[#1264D8]' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
              >
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Alamat
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px]">{addresses.length}</span>
              </button>
            </div>

            {activeTab === 'profile' ? (
              <ProfileSettings
                profile={profile}
                saving={savingProfile}
                photoBusy={photoBusy}
                onSave={handleSaveProfile}
                onUploadPhoto={handleUploadPhoto}
                onDeletePhoto={handleDeletePhoto}
                onRequestVerification={handleRequestVerification}
                onVerifyEmail={handleVerifyEmail}
              />
            ) : (
              <AddressManager
                addresses={addresses}
                busy={addressBusy}
                onCreate={handleCreateAddress}
                onUpdate={handleUpdateAddress}
                onDelete={handleDeleteAddress}
                onSetDefault={handleSetDefault}
              />
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            Profil belum tersedia.
          </div>
        )}
      </div>
      <ToastViewport toast={toast} onDismiss={dismissToast} />
    </section>
  );
}
