import mockAccount from '../data/mock-account.json';
import { addressService } from './addressService';
import { profileService } from '@/services/profileService';
import type { Profile } from '@/services/profileService';
import type {
  AddressInput,
  CustomerAddress,
  ProfileInput,
} from '../types/account';

const PROFILE_KEY = 'masga_profile_demo_profile';
const ADDRESSES_KEY = 'masga_profile_demo_addresses';
const DEMO_DELAY_MS = 250;
const initialProfile: Profile = {
  ...mockAccount.profile,
  role: 'pembeli',
  auth_provider: 'manual',
};
const initialAddresses: CustomerAddress[] = mockAccount.addresses;

export const isAccountDemoMode = process.env.NEXT_PUBLIC_PROFILE_DEMO === 'true';

function waitForDemo(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, DEMO_DELAY_MS));
}

function readDemoValue<T>(key: string, initialValue: T): T {
  const storedValue = window.localStorage.getItem(key);
  if (storedValue === null) {
    window.localStorage.setItem(key, JSON.stringify(initialValue));
    return initialValue;
  }

  return JSON.parse(storedValue) as T;
}

function writeDemoValue<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function requireToken(token: string | null): string {
  if (!token) throw new Error('Sesi login tidak ditemukan. Silakan masuk kembali.');
  return token;
}

function assertProfileResponse(response: Awaited<ReturnType<typeof profileService.get>>): Profile {
  if (!response.success || !response.data) {
    throw new Error(response.error || 'Profil gagal dimuat.');
  }
  return response.data;
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Foto gagal dibaca oleh browser.'));
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Hasil pembacaan foto tidak valid.'));
    };
    reader.readAsDataURL(file);
  });
}

function toAddressPayload(input: AddressInput) {
  return {
    ...input,
    sub_district: input.sub_district.trim() || null,
    latitude: input.latitude.trim() ? Number(input.latitude) : null,
    longitude: input.longitude.trim() ? Number(input.longitude) : null,
  };
}

function nextAddressId(addresses: CustomerAddress[]): number {
  return Math.max(2000, ...addresses.map((address) => address.id)) + 1;
}

export const accountRepository = {
  async getProfile(token: string | null): Promise<Profile> {
    if (isAccountDemoMode) {
      await waitForDemo();
      return readDemoValue<Profile>(PROFILE_KEY, initialProfile);
    }

    return assertProfileResponse(await profileService.get(requireToken(token)));
  },

  async getAddresses(token: string | null): Promise<CustomerAddress[]> {
    if (isAccountDemoMode) {
      await waitForDemo();
      return readDemoValue<CustomerAddress[]>(ADDRESSES_KEY, initialAddresses);
    }

    return addressService.list(requireToken(token));
  },

  async updateProfile(token: string | null, input: ProfileInput): Promise<Profile> {
    if (isAccountDemoMode) {
      await waitForDemo();
      const current = readDemoValue<Profile>(PROFILE_KEY, initialProfile);
      const updated = { ...current, ...input, updated_at: new Date().toISOString() };
      writeDemoValue(PROFILE_KEY, updated);
      return updated;
    }

    const response = await profileService.update(requireToken(token), input);
    if (!response.success) throw new Error(response.error || 'Profil gagal disimpan.');
    return this.getProfile(token);
  },

  async uploadPhoto(token: string | null, photo: File): Promise<Profile> {
    if (isAccountDemoMode) {
      const profile = readDemoValue<Profile>(PROFILE_KEY, initialProfile);
      const updated = {
        ...profile,
        profile_photo_url: await fileToDataUrl(photo),
        updated_at: new Date().toISOString(),
      };
      writeDemoValue(PROFILE_KEY, updated);
      return updated;
    }

    const response = await profileService.uploadPhoto(requireToken(token), photo);
    if (!response.success) throw new Error(response.error || 'Foto profil gagal diunggah.');
    return this.getProfile(token);
  },

  async deletePhoto(token: string | null): Promise<Profile> {
    if (isAccountDemoMode) {
      await waitForDemo();
      const profile = readDemoValue<Profile>(PROFILE_KEY, initialProfile);
      const updated = { ...profile, profile_photo_url: null, updated_at: new Date().toISOString() };
      writeDemoValue(PROFILE_KEY, updated);
      return updated;
    }

    const response = await profileService.deletePhoto(requireToken(token));
    if (!response.success) throw new Error(response.error || 'Foto profil gagal dihapus.');
    return this.getProfile(token);
  },

  async createAddress(token: string | null, input: AddressInput): Promise<CustomerAddress> {
    if (!isAccountDemoMode) return addressService.create(requireToken(token), input);

    await waitForDemo();
    const addresses = readDemoValue<CustomerAddress[]>(ADDRESSES_KEY, initialAddresses);
    const now = new Date().toISOString();
    const isDefault = input.is_default || addresses.length === 0;
    const created: CustomerAddress = {
      ...toAddressPayload(input),
      id: nextAddressId(addresses),
      user_id: mockAccount.profile.id,
      is_default: isDefault,
      created_at: now,
      updated_at: now,
    };
    const updated = addresses.map((address) => (
      isDefault ? { ...address, is_default: false } : address
    ));
    writeDemoValue(ADDRESSES_KEY, [...updated, created]);
    return created;
  },

  async updateAddress(
    token: string | null,
    id: number,
    input: AddressInput,
  ): Promise<CustomerAddress> {
    if (!isAccountDemoMode) return addressService.update(requireToken(token), id, input);

    await waitForDemo();
    const addresses = readDemoValue<CustomerAddress[]>(ADDRESSES_KEY, initialAddresses);
    const existing = addresses.find((address) => address.id === id);
    if (!existing) throw new Error('Alamat tidak ditemukan.');

    const updatedAddress: CustomerAddress = {
      ...existing,
      ...toAddressPayload(input),
      updated_at: new Date().toISOString(),
    };
    const updated = addresses.map((address) => {
      if (address.id === id) return updatedAddress;
      return input.is_default ? { ...address, is_default: false } : address;
    });
    writeDemoValue(ADDRESSES_KEY, updated);
    return updatedAddress;
  },

  async deleteAddress(token: string | null, id: number): Promise<CustomerAddress[]> {
    if (!isAccountDemoMode) {
      await addressService.remove(requireToken(token), id);
      return addressService.list(requireToken(token));
    }

    await waitForDemo();
    const addresses = readDemoValue<CustomerAddress[]>(ADDRESSES_KEY, initialAddresses);
    const removed = addresses.find((address) => address.id === id);
    if (!removed) throw new Error('Alamat tidak ditemukan.');

    const remaining = addresses.filter((address) => address.id !== id);
    if (removed.is_default && remaining.length > 0) {
      remaining[0] = { ...remaining[0], is_default: true };
    }
    writeDemoValue(ADDRESSES_KEY, remaining);
    return remaining;
  },

  async setDefaultAddress(token: string | null, id: number): Promise<CustomerAddress[]> {
    if (!isAccountDemoMode) {
      await addressService.setDefault(requireToken(token), id);
      return addressService.list(requireToken(token));
    }

    await waitForDemo();
    const addresses = readDemoValue<CustomerAddress[]>(ADDRESSES_KEY, initialAddresses);
    if (!addresses.some((address) => address.id === id)) {
      throw new Error('Alamat tidak ditemukan.');
    }
    const updated = addresses.map((address) => ({
      ...address,
      is_default: address.id === id,
      updated_at: address.id === id ? new Date().toISOString() : address.updated_at,
    }));
    writeDemoValue(ADDRESSES_KEY, updated);
    return updated;
  },
};
