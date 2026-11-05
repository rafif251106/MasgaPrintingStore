'use client';

import { FormEvent, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Home,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AddressFieldErrors,
  AddressInput,
  CustomerAddress,
} from '../types/account';
import { validateAddress } from '../validation';

interface AddressManagerProps {
  addresses: CustomerAddress[];
  busy: boolean;
  onCreate: (input: AddressInput) => Promise<boolean>;
  onUpdate: (id: number, input: AddressInput) => Promise<boolean>;
  onDelete: (id: number) => Promise<void>;
  onSetDefault: (id: number) => Promise<void>;
}

const EMPTY_ADDRESS: AddressInput = {
  label: '',
  recipient_name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  sub_district: '',
  postal_code: '',
  full_address: '',
  latitude: '',
  longitude: '',
  is_default: false,
};

const fieldClassName = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1677FF] focus:ring-4 focus:ring-blue-100';

function addressToInput(address: CustomerAddress): AddressInput {
  return {
    label: address.label,
    recipient_name: address.recipient_name,
    phone: address.phone,
    province: address.province,
    city: address.city,
    district: address.district,
    sub_district: address.sub_district ?? '',
    postal_code: address.postal_code,
    full_address: address.full_address,
    latitude: address.latitude === null ? '' : String(address.latitude),
    longitude: address.longitude === null ? '' : String(address.longitude),
    is_default: address.is_default,
  };
}

function AddressField({
  name,
  label,
  value,
  error,
  required = false,
  maxLength,
  placeholder,
  type = 'text',
  onChange,
}: {
  name: Exclude<keyof AddressInput, 'is_default'>;
  label: string;
  value: string;
  error?: string;
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
  type?: string;
  onChange: (name: Exclude<keyof AddressInput, 'is_default'>, value: string) => void;
}) {
  const id = `address-${name}`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}{required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(name, event.target.value)}
        className={`${fieldClassName} ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
      />
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

function AddressForm({
  initialAddress,
  busy,
  onCancel,
  onSave,
}: {
  initialAddress: CustomerAddress | null;
  busy: boolean;
  onCancel: () => void;
  onSave: (input: AddressInput) => Promise<boolean>;
}) {
  const [values, setValues] = useState<AddressInput>(
    initialAddress ? addressToInput(initialAddress) : { ...EMPTY_ADDRESS },
  );
  const [errors, setErrors] = useState<AddressFieldErrors>({});

  const updateField = (name: Exclude<keyof AddressInput, 'is_default'>, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateAddress(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const saved = await onSave({
      ...values,
      label: values.label.trim(),
      recipient_name: values.recipient_name.trim(),
      phone: values.phone.trim(),
      province: values.province.trim(),
      city: values.city.trim(),
      district: values.district.trim(),
      sub_district: values.sub_district.trim(),
      postal_code: values.postal_code.trim(),
      full_address: values.full_address.trim(),
      latitude: values.latitude.trim(),
      longitude: values.longitude.trim(),
    });
    if (saved) onCancel();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-dialog-title"
      className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div className="max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1677FF]">Buku alamat</p>
            <h2 id="address-dialog-title" className="mt-1 text-lg font-bold text-slate-900">
              {initialAddress ? 'Edit alamat' : 'Tambah alamat baru'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            aria-label="Tutup formulir alamat"
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <AddressField name="label" label="Label alamat" value={values.label} error={errors.label} required maxLength={50} placeholder="Rumah, kantor..." onChange={updateField} />
            <AddressField name="recipient_name" label="Nama penerima" value={values.recipient_name} error={errors.recipient_name} required maxLength={100} placeholder="Nama lengkap penerima" onChange={updateField} />
            <AddressField name="phone" label="Nomor telepon penerima" value={values.phone} error={errors.phone} required type="tel" maxLength={20} placeholder="081234567890" onChange={updateField} />
            <AddressField name="province" label="Provinsi" value={values.province} error={errors.province} required maxLength={80} placeholder="Jawa Barat" onChange={updateField} />
            <AddressField name="city" label="Kota / Kabupaten" value={values.city} error={errors.city} required maxLength={80} placeholder="Bandung" onChange={updateField} />
            <AddressField name="district" label="Kecamatan" value={values.district} error={errors.district} required maxLength={80} placeholder="Coblong" onChange={updateField} />
            <AddressField name="sub_district" label="Kelurahan (opsional)" value={values.sub_district} error={errors.sub_district} maxLength={80} placeholder="Dago" onChange={updateField} />
            <AddressField name="postal_code" label="Kode pos" value={values.postal_code} error={errors.postal_code} required type="text" maxLength={5} placeholder="40135" onChange={updateField} />
          </div>

          <div>
            <label htmlFor="address-full_address" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Alamat lengkap<span className="ml-1 text-red-500">*</span>
            </label>
            <textarea
              id="address-full_address"
              name="full_address"
              rows={3}
              maxLength={500}
              required
              value={values.full_address}
              aria-invalid={Boolean(errors.full_address)}
              aria-describedby={errors.full_address ? 'address-full_address-error' : undefined}
              onChange={(event) => updateField('full_address', event.target.value)}
              placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
              className={`${fieldClassName} resize-y ${errors.full_address ? 'border-red-300 focus:border-red-500 focus:ring-red-100' : ''}`}
            />
            <div className="mt-1.5 flex justify-between gap-3">
              {errors.full_address ? (
                <p id="address-full_address-error" className="text-xs text-red-600">{errors.full_address}</p>
              ) : <span />}
              <span className="text-xs text-slate-400">{values.full_address.length}/500</span>
            </div>
          </div>

          <details className="rounded-2xl border border-slate-200 px-4 py-3">
            <summary className="cursor-pointer text-sm font-semibold text-slate-700">
              Koordinat peta <span className="font-normal text-slate-400">(opsional)</span>
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <AddressField name="latitude" label="Latitude" value={values.latitude} error={errors.latitude} type="number" placeholder="-6.8915" onChange={updateField} />
              <AddressField name="longitude" label="Longitude" value={values.longitude} error={errors.longitude} type="number" placeholder="107.6107" onChange={updateField} />
            </div>
          </details>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-blue-100 bg-[#F4F9FF] p-4">
            <input
              type="checkbox"
              checked={values.is_default}
              disabled={Boolean(initialAddress?.is_default)}
              onChange={(event) => setValues((current) => ({ ...current, is_default: event.target.checked }))}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1677FF] focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <span>
              <span className="block text-sm font-semibold text-slate-800">Jadikan alamat utama</span>
              <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                {initialAddress?.is_default
                  ? 'Jadikan alamat lain sebagai utama untuk menggantinya.'
                  : 'Alamat ini akan dipilih otomatis saat checkout.'}
              </span>
            </span>
          </label>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onCancel} disabled={busy} className="min-h-11 rounded-full border border-slate-200 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">
              Batal
            </button>
            <button type="submit" disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#1677FF] px-5 text-sm font-semibold text-white transition hover:bg-[#0F6AF0] disabled:cursor-not-allowed disabled:opacity-60">
              {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Check aria-hidden="true" className="h-4 w-4" />}
              {busy ? 'Menyimpan...' : 'Simpan alamat'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AddressManager({
  addresses,
  busy,
  onCreate,
  onUpdate,
  onDelete,
  onSetDefault,
}: AddressManagerProps) {
  const [editingAddress, setEditingAddress] = useState<CustomerAddress | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const saveAddress = (input: AddressInput) => (
    editingAddress ? onUpdate(editingAddress.id, input) : onCreate(input)
  );

  return (
    <section aria-labelledby="address-section-title" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1677FF]">Untuk pengiriman pesanan</p>
          <h2 id="address-section-title" className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            Alamat saya <span className="ml-1 text-base font-medium text-slate-400">({addresses.length})</span>
          </h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">Simpan alamat tujuan agar checkout lebih praktis.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingAddress(null); setIsCreating(true); }}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-[#1677FF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F6AF0] focus:outline-none focus:ring-4 focus:ring-blue-200 sm:self-auto"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Tambah alamat
        </button>
      </div>

      <div className="p-5 sm:p-7">
        {addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]">
              <MapPin aria-hidden="true" className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Belum ada alamat tersimpan</h3>
            <p className="mt-1 text-sm text-slate-500">Tambahkan alamat tujuan untuk mempermudah pengiriman.</p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {addresses.map((address) => (
              <article key={address.id} className={`relative rounded-2xl border p-4 transition sm:p-5 ${address.is_default ? 'border-blue-200 bg-[#F8FBFF]' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${address.is_default ? 'bg-blue-100 text-[#1677FF]' : 'bg-slate-100 text-slate-500'}`}>
                    {address.label.toLowerCase().includes('rumah') ? <Home aria-hidden="true" className="h-5 w-5" /> : <MapPin aria-hidden="true" className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">{address.label}</h3>
                      {address.is_default && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#1264D8]">
                          <CheckCircle2 aria-hidden="true" className="h-3 w-3" /> Utama
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-semibold text-slate-800">{address.recipient_name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{address.phone}</p>
                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {address.full_address}, {address.district}
                      {address.sub_district ? `, ${address.sub_district}` : ''}, {address.city}, {address.province} {address.postal_code}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Edit alamat ${address.label}`}
                    onClick={() => { setEditingAddress(address); setIsCreating(false); }}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-[#1677FF]"
                  >
                    <Pencil aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3">
                  {!address.is_default && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onSetDefault(address.id)}
                      className="text-xs font-semibold text-[#1264D8] transition hover:underline disabled:opacity-50"
                    >
                      Jadikan utama
                    </button>
                  )}
                  {confirmDeleteId === address.id ? (
                    <span className="ml-auto flex items-center gap-2 text-xs">
                      <span className="text-slate-600">Hapus alamat ini?</span>
                      <button type="button" disabled={busy} onClick={() => setConfirmDeleteId(null)} className="font-semibold text-slate-500 hover:underline">Batal</button>
                      <button type="button" disabled={busy} onClick={() => { void onDelete(address.id).then(() => setConfirmDeleteId(null)); }} className="font-bold text-red-600 hover:underline disabled:opacity-50">Hapus</button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(address.id)}
                      className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-red-600"
                    >
                      <Trash2 aria-hidden="true" className="h-3.5 w-3.5" /> Hapus
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {(isCreating || editingAddress) && (
        <AddressForm
          initialAddress={editingAddress}
          busy={busy}
          onCancel={() => { setEditingAddress(null); setIsCreating(false); }}
          onSave={saveAddress}
        />
      )}
    </section>
  );
}
