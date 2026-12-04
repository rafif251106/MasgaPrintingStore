import { ApiResponse, request } from './apiClient';

export interface Profile {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'pembeli' | 'penjual';
  auth_provider: 'manual' | 'google';
  profile_photo_url: string | null;
  email_verified: boolean;
  addresses_count: number;
  created_at: string;
  updated_at: string;
}

interface ProfileEnvelope<T> {
  status: string;
  message: string;
  data: T;
}

export const profileService = {
  async get(token: string): Promise<ApiResponse<Profile>> {
    const response = await request<ProfileEnvelope<Profile>>('/profile', { method: 'GET' }, token);
    if (!response.success || !response.data) {
      return {
        success: false,
        error: response.error,
        errors: response.errors,
        status: response.status,
      };
    }

    return { success: true, data: response.data.data, status: response.status };
  },

  async update(token: string, profile: Pick<Profile, 'name' | 'phone'>): Promise<ApiResponse<unknown>> {
    return request('/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }, token);
  },

  async uploadPhoto(token: string, photo: File): Promise<ApiResponse<ProfileEnvelope<{ profile_photo_url: string }>>> {
    const formData = new FormData();
    formData.append('photo', photo);

    return request('/profile/photo', {
      method: 'POST',
      body: formData,
    }, token);
  },

  async deletePhoto(token: string): Promise<ApiResponse<unknown>> {
    return request('/profile/photo', { method: 'DELETE' }, token);
  },

  async sendVerificationCode(token: string): Promise<ApiResponse<ProfileEnvelope<unknown>>> {
    return request('/profile/send-verification', { method: 'POST' }, token);
  },

  async verifyEmailCode(token: string, code: string): Promise<ApiResponse<ProfileEnvelope<unknown>>> {
    return request('/profile/verify-email', { method: 'POST', body: JSON.stringify({ token: code }) }, token);
  },
};
