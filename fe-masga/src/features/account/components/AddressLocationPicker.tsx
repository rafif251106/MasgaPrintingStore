'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { LocateFixed, LoaderCircle, MapPin, Minus, Plus } from 'lucide-react';

export interface ResolvedMapAddress {
  latitude: string;
  longitude: string;
  province: string;
  city: string;
  city_candidates: string[];
  district: string;
  district_candidates: string[];
  sub_district: string;
  postal_code: string;
  full_address: string;
}

interface AddressLocationPickerProps {
  latitude: string;
  longitude: string;
  onResolved: (address: ResolvedMapAddress) => void;
}

const TILE_SIZE = 256;
const MAX_MERCATOR_LAT = 85.05112878;
const TILE_BASE_URL = 'https://tile.openstreetmap.org';

function toWorldPixel(latitude: number, longitude: number, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const safeLatitude = Math.max(-MAX_MERCATOR_LAT, Math.min(MAX_MERCATOR_LAT, latitude));
  const sinLatitude = Math.sin((safeLatitude * Math.PI) / 180);
  return {
    x: ((longitude + 180) / 360) * scale,
    y: (0.5 - Math.log((1 + sinLatitude) / (1 - sinLatitude)) / (4 * Math.PI)) * scale,
  };
}

function fromWorldPixel(x: number, y: number, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const wrappedX = ((x % scale) + scale) % scale;
  const boundedY = Math.max(0, Math.min(scale, y));
  const longitude = (wrappedX / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * boundedY) / scale;
  const latitude = (180 / Math.PI) * Math.atan(Math.sinh(n));
  return { latitude, longitude };
}

function readAddressPart(address: Record<string, string | undefined>, keys: string[]) {
  for (const key of keys) {
    if (address[key]) return address[key] as string;
  }
  return '';
}

export default function AddressLocationPicker({ latitude, longitude, onResolved }: AddressLocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const [size, setSize] = useState({ width: 640, height: 256 });
  const [point, setPoint] = useState(() => ({
    latitude: Number(latitude) || -6.2,
    longitude: Number(longitude) || 106.8,
  }));
  const [zoom, setZoom] = useState(16);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('Geser peta atau gunakan lokasi saat ini, lalu konfirmasi titiknya.');

  useEffect(() => {
    if (!mapRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(mapRef.current);
    return () => observer.disconnect();
  }, []);

  const [prevCoords, setPrevCoords] = useState({ latitude, longitude });
  if (latitude !== prevCoords.latitude || longitude !== prevCoords.longitude) {
    setPrevCoords({ latitude, longitude });
    if (latitude && longitude) {
      setPoint({ latitude: Number(latitude), longitude: Number(longitude) });
    }
  }

  const tiles = useMemo(() => {
    const center = toWorldPixel(point.latitude, point.longitude, zoom);
    const left = center.x - size.width / 2;
    const top = center.y - size.height / 2;
    const minTileX = Math.floor(left / TILE_SIZE);
    const maxTileX = Math.floor((left + size.width) / TILE_SIZE);
    const minTileY = Math.max(0, Math.floor(top / TILE_SIZE));
    const maxTileY = Math.min(2 ** zoom - 1, Math.floor((top + size.height) / TILE_SIZE));
    const result: Array<{ x: number; y: number; left: number; top: number }> = [];

    for (let tileY = minTileY; tileY <= maxTileY; tileY += 1) {
      for (let tileX = minTileX; tileX <= maxTileX; tileX += 1) {
        result.push({
          x: ((tileX % 2 ** zoom) + 2 ** zoom) % 2 ** zoom,
          y: tileY,
          left: tileX * TILE_SIZE - left,
          top: tileY * TILE_SIZE - top,
        });
      }
    }
    return result;
  }, [point, size, zoom]);

  const moveToCurrentLocation = () => {
    setMessage('Meminta izin lokasi perangkat...');
    if (!navigator.geolocation) {
      setMessage('Browser ini tidak mendukung lokasi perangkat.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPoint({ latitude: coords.latitude, longitude: coords.longitude });
        setMessage('Peta dipindahkan ke lokasi Anda. Tekan “Gunakan titik ini” untuk mengisi alamat.');
      },
      (error) => setMessage(error.code === error.PERMISSION_DENIED
        ? 'Izin lokasi ditolak. Aktifkan izin lokasi browser untuk melanjutkan.'
        : 'Lokasi belum berhasil didapatkan. Pastikan GPS aktif lalu coba lagi.'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest('button, a')) return;
    dragRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = dragRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const center = toWorldPixel(point.latitude, point.longitude, zoom);
    if (Math.abs(dx) + Math.abs(dy) < 8) {
      const bounds = event.currentTarget.getBoundingClientRect();
      const target = fromWorldPixel(
        center.x + event.clientX - bounds.left - size.width / 2,
        center.y + event.clientY - bounds.top - size.height / 2,
        zoom,
      );
      setPoint(target);
    } else {
      setPoint(fromWorldPixel(center.x - dx, center.y - dy, zoom));
    }
    dragRef.current = null;
    setMessage('Pin dipindahkan. Tekan “Gunakan titik ini” untuk mengisi alamat.');
  };

  const confirmPoint = async () => {
    setBusy(true);
    setMessage('Mencari alamat dari titik peta...');
    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        addressdetails: '1',
        zoom: '18',
        lat: point.latitude.toString(),
        lon: point.longitude.toString(),
      });
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Layanan pencarian alamat sedang tidak tersedia.');
      const result = await response.json() as {
        display_name?: string;
        address?: Record<string, string | undefined>;
      };
      const address = result.address ?? {};
      const fullAddress = (result.display_name ?? '').slice(0, 500);
      if (!fullAddress) throw new Error('Alamat tidak ditemukan di titik tersebut. Geser pin sedikit lalu coba lagi.');

      onResolved({
        latitude: point.latitude.toFixed(6),
        longitude: point.longitude.toFixed(6),
        province: readAddressPart(address, ['state', 'province']),
        city: readAddressPart(address, ['city_district', 'county', 'city', 'town', 'municipality', 'state_district']),
        city_candidates: ['city_district', 'county', 'city', 'town', 'municipality', 'state_district']
          .map((key) => address[key] ?? '').filter(Boolean),
        district: readAddressPart(address, ['suburb', 'district', 'borough', 'city_block']),
        district_candidates: ['suburb', 'district', 'borough', 'city_block']
          .map((key) => address[key] ?? '').filter(Boolean),
        sub_district: readAddressPart(address, ['neighbourhood', 'quarter', 'hamlet', 'village']),
        postal_code: readAddressPart(address, ['postcode']),
        full_address: fullAddress,
      });
      setMessage('Alamat dan koordinat berhasil diisi. Periksa kembali detailnya sebelum menyimpan.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Alamat gagal ditemukan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">Tentukan titik alamat</p>
          <p className="text-xs text-slate-500">Pin merah berada di tengah peta</p>
        </div>
        <button type="button" onClick={moveToCurrentLocation} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 text-sm font-semibold text-[#1677FF] transition hover:bg-blue-100">
          <LocateFixed aria-hidden="true" className="h-4 w-4" /> Lokasi saya
        </button>
      </div>

      <div
        ref={mapRef}
        role="application"
        aria-label="Peta untuk menentukan lokasi alamat"
        className="relative h-64 touch-none cursor-grab overflow-hidden bg-slate-100 active:cursor-grabbing"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {tiles.map((tile) => (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={`${zoom}-${tile.x}-${tile.y}`}
            alt=""
            draggable={false}
            src={`${TILE_BASE_URL}/${zoom}/${tile.x}/${tile.y}.png`}
            className="pointer-events-none absolute h-64 w-64 max-w-none select-none"
            style={{ left: tile.left, top: tile.top }}
          />
        ))}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-full drop-shadow-md">
          <MapPin aria-hidden="true" className="h-10 w-10 fill-red-600 text-white" />
        </div>
        <div className="absolute right-3 top-3 z-20 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow">
          <button type="button" aria-label="Perbesar peta" onClick={() => setZoom((current) => Math.min(19, current + 1))} className="grid h-10 w-10 place-items-center text-slate-700 hover:bg-slate-50"><Plus className="h-4 w-4" /></button>
          <button type="button" aria-label="Perkecil peta" onClick={() => setZoom((current) => Math.max(13, current - 1))} className="grid h-10 w-10 place-items-center border-t border-slate-100 text-slate-700 hover:bg-slate-50"><Minus className="h-4 w-4" /></button>
        </div>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="absolute bottom-1 right-1 z-20 rounded bg-white/90 px-1.5 py-0.5 text-[10px] text-slate-700">© OpenStreetMap contributors</a>
      </div>

      <div className="space-y-3 p-3">
        <p aria-live="polite" className="text-xs leading-relaxed text-slate-500">{busy && <LoaderCircle className="mr-1 inline h-3.5 w-3.5 animate-spin" />}{message}</p>
        <button type="button" onClick={confirmPoint} disabled={busy} className="min-h-11 w-full rounded-full bg-[#1677FF] px-5 text-sm font-semibold text-white transition hover:bg-[#0F6AF0] disabled:cursor-wait disabled:opacity-60">
          {busy ? 'Mencari alamat...' : 'Gunakan titik ini'}
        </button>
      </div>
    </div>
  );
}
