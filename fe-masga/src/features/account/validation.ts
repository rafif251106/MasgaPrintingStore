import type {
  AddressFieldErrors,
  AddressInput,
  ProfileFieldErrors,
  ProfileInput,
} from './types/account';

const PHONE_PATTERN = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
const NAME_PATTERN = /^[\p{L}\s'-]+$/u;

export function validateProfile(
  input: ProfileInput,
  email: string,
): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {};
  const name = input.name.trim();
  const phone = input.phone?.trim() ?? '';

  if (name.length < 3) errors.name = 'Nama minimal terdiri dari 3 karakter.';
  else if (name.length > 100) errors.name = 'Nama maksimal terdiri dari 100 karakter.';
  else if (!NAME_PATTERN.test(name)) {
    errors.name = 'Gunakan huruf, spasi, apostrof, atau tanda hubung saja.';
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Format email pada akun ini tidak valid.';
  }

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone = 'Masukkan nomor Indonesia yang valid, misalnya 081234567890.';
  }

  return errors;
}

export function validateAddress(input: AddressInput): AddressFieldErrors {
  const errors: AddressFieldErrors = {};
  const requiredFields: Array<Exclude<keyof AddressInput, 'is_default'>> = [
    'label',
    'recipient_name',
    'phone',
    'province',
    'city',
    'district',
    'postal_code',
    'full_address',
  ];

  for (const field of requiredFields) {
    if (!input[field].trim()) errors[field] = 'Bagian ini wajib diisi.';
  }

  if (input.label.trim().length > 50) errors.label = 'Label maksimal 50 karakter.';
  else if (!/^[\p{L}\s\d-]+$/u.test(input.label.trim())) {
    errors.label = 'Label hanya boleh berisi huruf, angka, spasi, dan tanda hubung.';
  }
  if (input.recipient_name.trim().length < 3) {
    errors.recipient_name = 'Nama penerima minimal 3 karakter.';
  } else if (input.recipient_name.trim().length > 100) {
    errors.recipient_name = 'Nama penerima maksimal 100 karakter.';
  }

  if (input.phone.trim() && !PHONE_PATTERN.test(input.phone.trim())) {
    errors.phone = 'Masukkan nomor Indonesia yang valid, misalnya 081234567890.';
  }

  if (input.postal_code.trim() && !/^\d{5}$/.test(input.postal_code.trim())) {
    errors.postal_code = 'Kode pos harus terdiri dari 5 digit.';
  }

  if (input.full_address.trim().length > 500) {
    errors.full_address = 'Alamat lengkap maksimal 500 karakter.';
  }

  for (const field of ['latitude', 'longitude'] as const) {
    const rawValue = input[field].trim();
    if (!rawValue) continue;

    const value = Number(rawValue);
    const min = field === 'latitude' ? -90 : -180;
    const max = field === 'latitude' ? 90 : 180;
    if (!Number.isFinite(value) || value < min || value > max) {
      errors[field] = field === 'latitude'
        ? 'Latitude harus berada di antara -90 dan 90.'
        : 'Longitude harus berada di antara -180 dan 180.';
    }
  }

  return errors;
}
