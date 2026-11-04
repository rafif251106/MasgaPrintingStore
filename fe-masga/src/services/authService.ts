import { request, ApiResponse } from './apiClient';
import { User, LoginPayload, RegisterPayload } from '@/types/auth';

export interface AuthSuccessData {
  user: User;
  token: string;
}

export const authService = {
  /**
   * PPL-01-04: Login Pembeli
   * Endpoint: POST /api/login
   */
  async login(payload: LoginPayload): Promise<ApiResponse<AuthSuccessData>> {
    return request<AuthSuccessData>('/login', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
      }),
    });
  },

  /**
   * PPL-01-04: Registrasi Pembeli
   * Endpoint: POST /api/register
   */
  async register(payload: RegisterPayload): Promise<ApiResponse<AuthSuccessData>> {
    return request<AuthSuccessData>('/register', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        password: payload.password,
        password_confirmation: payload.password_confirmation,
        phone: payload.phone || null,
      }),
    });
  },

  /**
   * PPL-03-04: Login Admin / Penjual
   * Endpoint: POST /api/admin/login
   * Backend memvalidasi password dan memastikan role === 'penjual'.
   */
  async adminLogin(payload: LoginPayload): Promise<ApiResponse<AuthSuccessData>> {
    return request<AuthSuccessData>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
      }),
    });
  },

  /**
   * Logout Akun
   * Endpoint: POST /api/logout
   */
  async logout(token: string): Promise<ApiResponse<{ message: string }>> {
    return request<{ message: string }>('/logout', {
      method: 'POST',
    }, token);
  },

  /**
   * Ambil data profil user yang sedang login
   * Endpoint: GET /api/user
   */
  async getCurrentUser(token: string): Promise<ApiResponse<User>> {
    return request<User>('/user', {
      method: 'GET',
    }, token);
  },

  /**
   * PPL-01A: Login dengan Akun Google
   * // TODO: menunggu endpoint backend OAuth Google di be-masga
   * Saat ini menggunakan fallback simulasi terverifikasi di frontend
   * Akun otomatis dibuat saat pertama login tanpa meminta data tambahan sesuai kriteria penerimaan.
   */
  async loginWithGoogle(): Promise<ApiResponse<AuthSuccessData>> {
    await new Promise((r) => setTimeout(r, 800));
    const googleUser: User = {
      id: 88,
      name: 'Pembeli Google Masga',
      email: 'pembeli.google@gmail.com',
      phone: '081298765432',
      role: 'pembeli',
      auth_provider: 'google',
      created_at: new Date().toISOString(),
    };
    const token = 'google_oauth_fallback_' + Math.random().toString(36).substring(2);
    return {
      success: true,
      data: { user: googleUser, token },
    };
  },
};

