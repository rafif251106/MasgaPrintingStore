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

  async requestPasswordReset(email: string): Promise<ApiResponse<{ status: string; message: string }>> {
    return request<{ status: string; message: string }>('/password/forgot', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(payload: {
    email: string;
    code: string;
    password: string;
    password_confirmation: string;
  }): Promise<ApiResponse<{ status: string; message: string }>> {
    return request<{ status: string; message: string }>('/password/reset', {
      method: 'POST',
      body: JSON.stringify(payload),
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

  /** Login Google menggunakan credential ID token dari Google Identity Services. */
  async loginWithGoogle(credential: string): Promise<ApiResponse<AuthSuccessData>> {
    return request<AuthSuccessData>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    });
  },
};

