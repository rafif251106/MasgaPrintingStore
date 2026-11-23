'use client';

import { FormEvent, useEffect, useState } from 'react';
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
import { indonesiaRegionService, type RegionOption } from '@/features/checkout/services/indonesiaRegionService';
import AddressLocationPicker, { type ResolvedMapAddress } from './AddressLocationPicker';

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

const fieldClassName = 'w-full min-w-0 max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#1677FF] focus:ring-4 focus:ring-blue-100 sm:px-3.5 sm:py-3';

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
  const [provinces, setProvinces] = useState<RegionOption[]>([]);
  const [cities, setCities] = useState<RegionOption[]>([]);
  const [districts, setDistricts] = useState<RegionOption[]>([]);
  const [postalCodes, setPostalCodes] = useState<string[]>([]);
  const [provinceId, setProvinceId] = useState('');
  const [cityId, setCityId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [regionLoading, setRegionLoading] = useState(false);
  const [regionError, setRegionError] = useState('');
  const normalizeRegion = (name: string) => {
    const normalized = name.toLocaleLowerCase('id-ID')
      .replace(/,\s*(indonesia|indonesian archipelago).*$/i, '')
      .replace(/^(special region of|special capital region of|province of)\s+/i, '')
      .replace(/\s+province$/i, '')
      .replace(/^daerah khusus ibukota\s+/i, '')
      .replace(/^dki\s+/i, '')
      .replace(/^(kabupaten administrasi|kabupaten|kota administrasi|kota|provinsi)\s+/i, '')
      .replace(/[.,_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const aliases: Record<string, string> = {
      'west java': 'jawa barat',
      'central java': 'jawa tengah',
      'east java': 'jawa timur',
      'special region of yogyakarta': 'daerah istimewa yogyakarta',
      'yogyakarta special region': 'daerah istimewa yogyakarta',
      yogyakarta: 'daerah istimewa yogyakarta',
      'di yogyakarta': 'daerah istimewa yogyakarta',
      'north sumatra': 'sumatera utara',
      'west sumatra': 'sumatera barat',
      'south sumatra': 'sumatera selatan',
      'bangka belitung islands': 'kepulauan bangka belitung',
      'bangka-belitung islands': 'kepulauan bangka belitung',
      'riau islands': 'kepulauan riau',
      'west kalimantan': 'kalimantan barat',
      'central kalimantan': 'kalimantan tengah',
      'south kalimantan': 'kalimantan selatan',
      'east kalimantan': 'kalimantan timur',
      'north kalimantan': 'kalimantan utara',
      'west nusa tenggara': 'nusa tenggara barat',
      'east nusa tenggara': 'nusa tenggara timur',
      'north sulawesi': 'sulawesi utara',
      'central sulawesi': 'sulawesi tengah',
      'south sulawesi': 'sulawesi selatan',
      'southeast sulawesi': 'sulawesi tenggara',
      'west sulawesi': 'sulawesi barat',
      'north maluku': 'maluku utara',
      'west papua': 'papua barat',
      'southwest papua': 'papua barat daya',
      'central papua': 'papua tengah',
      'highland papua': 'papua pegunungan',
      'south papua': 'papua selatan',
    };

    return aliases[normalized] ?? normalized;
  };

  const matchRegion = (options: RegionOption[], candidates: string[]) => {
    const normalizedCandidates = candidates.map(normalizeRegion).filter(Boolean);
    return options.find((item) => normalizedCandidates.includes(normalizeRegion(item.name)))
      ?? options.find((item) => normalizedCandidates.some((name) => (
        name.length > 4 && (normalizeRegion(item.name).includes(name) || name.includes(normalizeRegion(item.name)))
      )));
  };

  useEffect(() => {
    let active = true;
    const loadInitialRegions = async () => {
      setRegionLoading(true);
      try {
        const provinceOptions = await indonesiaRegionService.getProvinces();
        if (!active) return;
        setProvinces(provinceOptions);
        const province = provinceOptions.find((item) => normalizeRegion(item.name) === normalizeRegion(values.province));
        if (!province) return;
        setProvinceId(province.id);

        const cityOptions = await indonesiaRegionService.getRegencies(province.id);
        if (!active) return;
        setCities(cityOptions);
        const city = cityOptions.find((item) => normalizeRegion(item.name) === normalizeRegion(values.city));
        if (!city) return;
        setCityId(city.id);

        const districtOptions = await indonesiaRegionService.getDistricts(city.id);
        if (!active) return;
        setDistricts(districtOptions);
        const district = districtOptions.find((item) => normalizeRegion(item.name) === normalizeRegion(values.district));
        if (!district) return;
        setDistrictId(district.id);
        const codes = await indonesiaRegionService.getPostalCodes(district.id);
        if (active) setPostalCodes(values.postal_code && !codes.includes(values.postal_code)
          ? [...codes, values.postal_code].sort()
          : codes);
      } catch {
        if (active) setRegionError('Data wilayah tidak dapat dimuat. Periksa koneksi lalu coba lagi.');
      } finally {
        if (active) setRegionLoading(false);
      }
    };
    void loadInitialRegions();
    return () => { active = false; };
    // Initial values are used once to hydrate cascading selections for edit mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateField = (name: Exclude<keyof AddressInput, 'is_default'>, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const applyResolvedAddress = async (resolved: ResolvedMapAddress) => {
    setValues((current) => ({
      ...current,
      latitude: resolved.latitude,
      longitude: resolved.longitude,
      full_address: resolved.full_address || current.full_address,
      province: resolved.province || current.province,
      city: resolved.city || current.city,
      district: resolved.district || current.district,
      sub_district: resolved.sub_district || current.sub_district,
      postal_code: resolved.postal_code,
    }));
    setErrors((current) => ({ ...current, latitude: undefined, longitude: undefined, full_address: undefined }));

    setRegionLoading(true);
    setRegionError('');
    try {
      const provinceOptions = provinces.length ? provinces : await indonesiaRegionService.getProvinces();
      setProvinces(provinceOptions);
      const province = matchRegion(provinceOptions, [resolved.province]);
      setProvinceId(province?.id ?? (resolved.province ? `map:${resolved.province}` : ''));
      if (!province) {
        if (resolved.province) setProvinces([...provinceOptions, { id: `map:${resolved.province}`, name: resolved.province }]);
        setCityId(''); setDistrictId(''); setCities([]); setDistricts([]); setPostalCodes([]);
        if (resolved.province) setRegionError('Wilayah sudah terisi dari peta. Pilih provinsi yang cocok dari dropdown untuk melengkapi kode pos.');
        return;
      }
      setValues((current) => ({ ...current, province: province.name }));

      const cityOptions = await indonesiaRegionService.getRegencies(province.id);
      setCities(cityOptions);
      const city = matchRegion(cityOptions, resolved.city_candidates.length ? resolved.city_candidates : [resolved.city]);
      setCityId(city?.id ?? (resolved.city ? `map:${resolved.city}` : ''));
      if (!city) {
        if (resolved.city) setCities([...cityOptions, { id: `map:${resolved.city}`, name: resolved.city }]);
        setDistrictId(''); setDistricts([]); setPostalCodes([]);
        if (resolved.city) setRegionError('Kota dari peta belum cocok dengan daftar wilayah. Pilih kota/kabupaten dari dropdown.');
        return;
      }
      setValues((current) => ({ ...current, city: city.name }));

      const districtOptions = await indonesiaRegionService.getDistricts(city.id);
      setDistricts(districtOptions);
      const district = matchRegion(districtOptions, resolved.district_candidates.length ? resolved.district_candidates : [resolved.district]);
      setDistrictId(district?.id ?? (resolved.district ? `map:${resolved.district}` : ''));
      if (!district) {
        if (resolved.district) setDistricts([...districtOptions, { id: `map:${resolved.district}`, name: resolved.district }]);
        setPostalCodes([]);
        if (resolved.district) setRegionError('Kecamatan dari peta belum cocok dengan daftar wilayah. Pilih kecamatan dari dropdown.');
        return;
      }
      setValues((current) => ({ ...current, district: district.name }));

      const codes = await indonesiaRegionService.getPostalCodes(district.id);
      const postalCode = resolved.postal_code || (codes.length === 1 ? codes[0] : '');
      if (postalCode && postalCode !== resolved.postal_code) {
        setValues((current) => ({ ...current, postal_code: postalCode }));
      }
      setPostalCodes(postalCode && !codes.includes(postalCode)
        ? [...codes, postalCode].sort()
        : codes);
    } catch {
      setRegionError('Alamat dari peta terisi, tetapi daftar wilayah gagal dimuat. Pilih ulang wilayah melalui dropdown.');
    } finally {
      setRegionLoading(false);
    }
  };

  const selectClass = `${fieldClassName} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`;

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
      <div className="max-h-[94dvh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-2xl sm:rounded-3xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-7 sm:py-4">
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

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-4 py-4 sm:space-y-5 sm:px-7 sm:py-6">
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            <AddressField name="label" label="Label alamat" value={values.label} error={errors.label} required maxLength={50} placeholder="Rumah, kantor..." onChange={updateField} />
            <AddressField name="recipient_name" label="Nama penerima" value={values.recipient_name} error={errors.recipient_name} required maxLength={100} placeholder="Nama lengkap penerima" onChange={updateField} />
            <AddressField name="phone" label="Nomor telepon penerima" value={values.phone} error={errors.phone} required type="tel" maxLength={20} placeholder="081234567890" onChange={updateField} />
            <div>
              <label htmlFor="address-province" className="mb-1.5 block text-sm font-semibold text-slate-700">Provinsi<span className="ml-1 text-red-500">*</span></label>
              <select id="address-province" value={provinceId} required disabled={regionLoading || provinces.length === 0} className={selectClass} onChange={async (event) => {
                const selected = provinces.find((item) => item.id === event.target.value);
                setProvinceId(event.target.value); setCityId(''); setDistrictId(''); setCities([]); setDistricts([]); setPostalCodes([]); setRegionError('');
                updateField('province', selected?.name ?? ''); updateField('city', ''); updateField('district', ''); updateField('postal_code', '');
                if (!selected) return;
                setRegionLoading(true);
                try { setCities(await indonesiaRegionService.getRegencies(selected.id)); }
                catch { setRegionError('Daftar kota/kabupaten gagal dimuat.'); }
                finally { setRegionLoading(false); }
              }}>
                <option value="">Pilih provinsi</option>{provinces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              {errors.province && <p className="mt-1.5 text-xs text-red-600">{errors.province}</p>}
            </div>
            <div>
              <label htmlFor="address-city" className="mb-1.5 block text-sm font-semibold text-slate-700">Kota / Kabupaten<span className="ml-1 text-red-500">*</span></label>
              <select id="address-city" value={cityId} required disabled={!provinceId || regionLoading} className={selectClass} onChange={async (event) => {
                const selected = cities.find((item) => item.id === event.target.value);
                setCityId(event.target.value); setDistrictId(''); setDistricts([]); setPostalCodes([]); setRegionError('');
                updateField('city', selected?.name ?? ''); updateField('district', ''); updateField('postal_code', '');
                if (!selected) return;
                setRegionLoading(true);
                try { setDistricts(await indonesiaRegionService.getDistricts(selected.id)); }
                catch { setRegionError('Daftar kecamatan gagal dimuat.'); }
                finally { setRegionLoading(false); }
              }}>
                <option value="">{provinceId ? 'Pilih kota/kabupaten' : 'Pilih provinsi dahulu'}</option>{cities.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              {errors.city && <p className="mt-1.5 text-xs text-red-600">{errors.city}</p>}
            </div>
            <div>
              <label htmlFor="address-district" className="mb-1.5 block text-sm font-semibold text-slate-700">Kecamatan<span className="ml-1 text-red-500">*</span></label>
              <select id="address-district" value={districtId} required disabled={!cityId || regionLoading} className={selectClass} onChange={async (event) => {
                const selected = districts.find((item) => item.id === event.target.value);
                setDistrictId(event.target.value); setPostalCodes([]); setRegionError('');
                updateField('district', selected?.name ?? ''); updateField('postal_code', '');
                if (!selected) return;
                setRegionLoading(true);
                try { setPostalCodes(await indonesiaRegionService.getPostalCodes(selected.id)); }
                catch { setRegionError('Daftar kode pos gagal dimuat.'); }
                finally { setRegionLoading(false); }
              }}>
                <option value="">{cityId ? 'Pilih kecamatan' : 'Pilih kota/kabupaten dahulu'}</option>{districts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              {errors.district && <p className="mt-1.5 text-xs text-red-600">{errors.district}</p>}
            </div>
            <AddressField name="sub_district" label="Kelurahan (opsional)" value={values.sub_district} error={errors.sub_district} maxLength={80} placeholder="Dago" onChange={updateField} />
            <div>
              <label htmlFor="address-postal" className="mb-1.5 block text-sm font-semibold text-slate-700">Kode pos<span className="ml-1 text-red-500">*</span></label>
              <select id="address-postal" value={values.postal_code} required disabled={!districtId || regionLoading} className={selectClass} onChange={(event) => updateField('postal_code', event.target.value)}>
                <option value="">{districtId ? 'Pilih kode pos' : 'Pilih kecamatan dahulu'}</option>{postalCodes.map((code) => <option key={code} value={code}>{code}</option>)}
              </select>
              {errors.postal_code && <p className="mt-1.5 text-xs text-red-600">{errors.postal_code}</p>}
            </div>
          </div>

          {regionError && <p role="alert" className="text-xs text-amber-700">{regionError}</p>}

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
              Gunakan peta untuk mengisi alamat <span className="font-normal text-slate-400">(opsional)</span>
            </summary>
            <div className="mt-4 space-y-4">
              <AddressLocationPicker
                latitude={values.latitude}
                longitude={values.longitude}
                onResolved={(address) => { void applyResolvedAddress(address); }}
              />
              <div className="grid gap-4 sm:grid-cols-2">
              <AddressField name="latitude" label="Latitude" value={values.latitude} error={errors.latitude} type="number" placeholder="-6.8915" onChange={updateField} />
              <AddressField name="longitude" label="Longitude" value={values.longitude} error={errors.longitude} type="number" placeholder="107.6107" onChange={updateField} />
              </div>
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

          <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:flex sm:justify-end sm:gap-3 sm:pt-4">
            <button type="button" onClick={onCancel} disabled={busy} className="min-h-10 rounded-full border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:min-h-11 sm:px-5 sm:text-sm">
              Batal
            </button>
            <button type="submit" disabled={busy} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-[#1677FF] px-3 text-xs font-semibold text-white transition hover:bg-[#0F6AF0] disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-11 sm:gap-2 sm:px-5 sm:text-sm">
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
    <section aria-labelledby="address-section-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
      <div className="flex flex-col gap-2.5 border-b border-slate-100 px-3.5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-7 sm:py-5">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#1677FF] sm:text-xs sm:tracking-[0.16em]">Untuk pengiriman pesanan</p>
          <h2 id="address-section-title" className="mt-1 text-base font-bold tracking-tight text-slate-900 sm:text-xl">
            Alamat saya <span className="ml-1 text-base font-medium text-slate-400">({addresses.length})</span>
          </h2>
          <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">Simpan alamat tujuan agar checkout lebih praktis.</p>
        </div>
        <button
          type="button"
          onClick={() => { setEditingAddress(null); setIsCreating(true); }}
          className="inline-flex min-h-8 w-fit items-center justify-center gap-1.5 self-start rounded-full bg-[#1677FF] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#0F6AF0] focus:outline-none focus:ring-4 focus:ring-blue-200 sm:min-h-11 sm:gap-2 sm:self-auto sm:px-4 sm:py-2.5 sm:text-sm"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          Tambah alamat
        </button>
      </div>

      <div className="p-3.5 sm:p-7">
        {addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#1677FF]">
              <MapPin aria-hidden="true" className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-semibold text-slate-900">Belum ada alamat tersimpan</h3>
            <p className="mt-1 text-sm text-slate-500">Tambahkan alamat tujuan untuk mempermudah pengiriman.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:gap-4 xl:grid-cols-2">
            {addresses.map((address) => (
              <article key={address.id} className={`relative min-w-0 rounded-xl border p-3 transition sm:rounded-2xl sm:p-5 ${address.is_default ? 'border-blue-200 bg-[#F8FBFF]' : 'border-slate-200 bg-white'}`}>
                <div className="flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${address.is_default ? 'bg-blue-100 text-[#1677FF]' : 'bg-slate-100 text-slate-500'}`}>
                    {address.label.toLowerCase().includes('rumah') ? <Home aria-hidden="true" className="h-5 w-5" /> : <MapPin aria-hidden="true" className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="min-w-0 break-words font-bold text-slate-900">{address.label}</h3>
                      {address.is_default && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#1264D8]">
                          <CheckCircle2 aria-hidden="true" className="h-3 w-3" /> Utama
                        </span>
                      )}
                    </div>
                    <p className="mt-1 break-words text-xs font-medium text-slate-700 sm:text-sm">{address.recipient_name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500 sm:text-xs">{address.phone}</p>
                    <p className="mt-1 truncate text-[11px] text-slate-600 sm:text-xs">
                      {address.district}, {address.city}, {address.province} {address.postal_code}
                    </p>
                    <details className="mt-1.5">
                      <summary className="w-fit cursor-pointer text-[11px] font-semibold text-[#1264D8] hover:underline sm:text-xs">
                        Lihat alamat lengkap
                      </summary>
                      <p className="mt-1 break-words text-xs leading-5 text-slate-600 [overflow-wrap:anywhere]">
                        {address.full_address}, {address.district}
                        {address.sub_district ? `, ${address.sub_district}` : ''}, {address.city}, {address.province} {address.postal_code}
                      </p>
                    </details>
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
                    <span className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-2 text-xs">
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
