'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginPayload, RegisterPayload } from '@/types/auth';
import { authService, AuthSuccessData } from '@/services/authService';
import { ApiResponse } from '@/services/apiClient';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<ApiResponse<AuthSuccessData>>;
  adminLogin: (payload: LoginPayload) => Promise<ApiResponse<AuthSuccessData>>;
  register: (payload: RegisterPayload) => Promise<ApiResponse<AuthSuccessData>>;
  loginWithGoogle: (credential: string) => Promise<ApiResponse<AuthSuccessData>>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'masga_auth_token';
const USER_KEY = 'masga_auth_user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);
        if (storedToken && storedUser) {
          const cachedUser = JSON.parse(storedUser) as User;
          if (active) {
            setToken(storedToken);
            setUser(cachedUser);
          }

          const response = await authService.getCurrentUser(storedToken);
          if (response.success && response.data && active) {
            setUser(response.data);
            localStorage.setItem(USER_KEY, JSON.stringify(response.data));
          } else if (response.status === 401 && active) {
            localStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(USER_KEY);
            setToken(null);
            setUser(null);
          }
        }
      } catch (e) {
        console.warn('Gagal memuat sesi autentikasi dari localStorage', e);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void restoreSession();
    return () => { active = false; };
  }, []);

  const saveSession = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    try {
      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    } catch (e) {
      console.error('Gagal menyimpan sesi ke localStorage', e);
    }
  };

  const clearSession = () => {
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.error('Gagal menghapus sesi dari localStorage', e);
    }
  };

  const login = async (payload: LoginPayload): Promise<ApiResponse<AuthSuccessData>> => {
    setIsLoading(true);
    const res = await authService.login(payload);
    if (res.success && res.data) {
      saveSession(res.data.token, res.data.user);
    }
    setIsLoading(false);
    return res;
  };

  const adminLogin = async (payload: LoginPayload): Promise<ApiResponse<AuthSuccessData>> => {
    setIsLoading(true);
    const res = await authService.adminLogin(payload);
    if (res.success && res.data) {
      // Pastikan akun memiliki hak admin/penjual
      if (res.data.user.role === 'penjual') {
        saveSession(res.data.token, res.data.user);
      } else {
        setIsLoading(false);
        return {
          success: false,
          error: 'Akun ini tidak memiliki hak akses admin.',
        };
      }
    }
    setIsLoading(false);
    return res;
  };

  const register = async (payload: RegisterPayload): Promise<ApiResponse<AuthSuccessData>> => {
    setIsLoading(true);
    const res = await authService.register(payload);
    if (res.success && res.data) {
      saveSession(res.data.token, res.data.user);
    }
    setIsLoading(false);
    return res;
  };

  const loginWithGoogle = async (credential: string): Promise<ApiResponse<AuthSuccessData>> => {
    setIsLoading(true);
    const res = await authService.loginWithGoogle(credential);
    if (res.success && res.data) {
      saveSession(res.data.token, res.data.user);
    }
    setIsLoading(false);
    return res;
  };

  const logout = async () => {
    setIsLoading(true);
    if (token) {
      await authService.logout(token);
    }
    clearSession();
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isAdmin: !!user && user.role === 'penjual',
        isLoading,
        login,
        adminLogin,
        register,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
