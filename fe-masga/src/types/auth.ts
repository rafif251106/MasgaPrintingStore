export type UserRole = 'pembeli' | 'penjual';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  profile_photo_path?: string | null;
  profile_photo_url?: string | null;
  role: UserRole;
  auth_provider?: 'manual' | 'google';
  created_at?: string;
  updated_at?: string;
}

export interface AuthResponse {
  user?: User;
  token?: string;
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
}
