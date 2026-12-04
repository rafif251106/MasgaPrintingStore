export interface RegionOption {
  id: string;
  name: string;
}

interface RegionResponse<T> {
  data: T;
}

interface VillageRegion extends RegionOption {
  postal_code?: string | null;
}

const API_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/v2';
const responseCache = new Map<string, Promise<unknown>>();

async function fetchRegionData<T>(path: string): Promise<T> {
  let request = responseCache.get(path);

  if (!request) {
    request = fetch(`${API_BASE}/${path}.json`, { cache: 'force-cache' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Data wilayah belum dapat dimuat.');
        const result = (await response.json()) as RegionResponse<T>;
        return result.data;
      })
      .catch((error: unknown) => {
        responseCache.delete(path);
        throw error;
      });
    responseCache.set(path, request);
  }

  return (await request) as T;
}

export const indonesiaRegionService = {
  getProvinces: () => fetchRegionData<RegionOption[]>('provinces'),
  getRegencies: (provinceId: string) =>
    fetchRegionData<RegionOption[]>(`regencies/${provinceId}`),
  getDistricts: (regencyId: string) =>
    fetchRegionData<RegionOption[]>(`districts/${regencyId}`),
  async getPostalCodes(districtId: string): Promise<string[]> {
    const villages = await fetchRegionData<VillageRegion[]>(`villages/${districtId}`);
    return [...new Set(villages.map((village) => village.postal_code).filter((code): code is string => Boolean(code)))].sort();
  },
};
