import type { Profile } from '@/services/profileService';

export interface CustomerAddress {
  id: number;
  user_id: number;
  label: string;
  recipient_name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  sub_district: string | null;
  postal_code: string;
  full_address: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface AddressInput {
  label: string;
  recipient_name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  sub_district: string;
  postal_code: string;
  full_address: string;
  latitude: string;
  longitude: string;
  is_default: boolean;
}

export type ProfileInput = Pick<Profile, 'name' | 'phone'>;
export type ProfileFieldErrors = Partial<Record<'name' | 'phone' | 'email' | 'photo', string>>;
export type AddressFieldErrors = Partial<Record<keyof AddressInput, string>>;
