/**
 * API Client untuk komunikasi dengan backend Laravel be-masga
 * Base URL dapat dikonfigurasi via NEXT_PUBLIC_API_URL.
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

/** Resolve Laravel public-storage paths against the backend host. */
export function resolveApiAssetUrl(url?: string | null): string {
  if (!url || !url.startsWith('/storage/')) return url || '';

  try {
    const backendOrigin = API_BASE_URL.replace(/\/api\/?$/, '');
    return new URL(url, `${backendOrigin}/`).toString();
  } catch {
    return url;
  }
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  status?: number;
}

export async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers: Record<string, string> = {
    'Accept': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (!isFormData && options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    let data: Record<string, unknown> = {};
    const text = await res.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }
    }

    if (!res.ok) {
      return {
        success: false,
        error: (data.error as string) || (data.message as string) || `Permintaan gagal (${res.status})`,
        errors: data.errors as Record<string, string[]> | undefined,
        status: res.status,
      };
    }

    return {
      success: true,
      data: data as T,
      status: res.status,
    };
  } catch (err: unknown) {
    console.warn(`[API Client] Koneksi ke backend gagal di ${url}:`, err);
    return {
      success: false,
      error: `Tidak dapat terhubung ke server backend (${API_BASE_URL}). Pastikan Laravel berjalan dan URL API dapat diakses dari browser.`,
      status: 0,
    };
  }
}

