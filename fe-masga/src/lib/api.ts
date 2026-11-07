import { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  status?: number;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export async function loginBuyerApi(payload: LoginPayload): Promise<ApiResponse<{ user: User; token: string }>> {
  try {
    const res = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: AuthResponse = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: data.error || (data.message ? data.message : 'Login gagal. Periksa kembali email dan kata sandi Anda.'),
        errors: data.errors,
        status: res.status,
      };
    }

    if (!data.user || !data.token) {
      return {
        success: false,
        error: 'Respons server tidak valid.',
        status: res.status,
      };
    }

    return {
      success: true,
      data: {
        user: data.user,
        token: data.token,
      },
      status: res.status,
    };
  } catch (err: unknown) {
    console.error('API Error [loginBuyer]:', err);
    return {
      success: false,
      error: 'Tidak dapat terhubung ke server backend (http://localhost:8000). Pastikan backend Laravel sudah berjalan.',
      status: 0,
    };
  }
}

export async function registerBuyerApi(payload: RegisterPayload): Promise<ApiResponse<{ user: User; token: string }>> {
  try {
    const res = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data: AuthResponse = await res.json();

    if (!res.ok) {
      return {
        success: false,
        error: data.error || (data.message ? data.message : 'Registrasi gagal. Silakan periksa kembali data Anda.'),
        errors: data.errors,
        status: res.status,
      };
    }

    if (!data.user || !data.token) {
      return {
        success: false,
        error: 'Respons server tidak valid.',
        status: res.status,
      };
    }

    return {
      success: true,
      data: {
        user: data.user,
        token: data.token,
      },
      status: res.status,
    };
  } catch (err: unknown) {
    console.error('API Error [registerBuyer]:', err);
    return {
      success: false,
      error: 'Tidak dapat terhubung ke server backend (http://localhost:8000). Pastikan backend Laravel sudah berjalan.',
      status: 0,
    };
  }
}

export async function logoutApi(token: string): Promise<ApiResponse<{ message: string }>> {
  try {
    const res = await fetch(`${API_BASE_URL}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    const data = await res.json();
    return {
      success: res.ok,
      data: { message: data.message || 'Berhasil keluar.' },
    };
  } catch (err: unknown) {
    console.error('API Error [logout]:', err);
    return {
      success: false,
      error: 'Gagal terhubung ke server saat logout.',
    };
  }
}

export async function getCurrentUserApi(token: string): Promise<ApiResponse<User>> {
  try {
    const res = await fetch(`${API_BASE_URL}/user`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return { success: false, error: 'Sesi telah berakhir.' };
    }

    const user: User = await res.json();
    return { success: true, data: user };
  } catch (err: unknown) {
    console.error('API Error [getCurrentUser]:', err);
    return {
      success: false,
      error: 'Tidak dapat mengambil profil pengguna.',
    };
  }
}

