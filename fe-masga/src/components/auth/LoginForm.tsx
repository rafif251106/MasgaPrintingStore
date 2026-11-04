'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/ui/Logo';
import TextInput from '@/components/ui/TextInput';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import { Mail, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';

  const { login, loginWithGoogle, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const validate = () => {
    let isValid = true;
    setEmailError(undefined);
    setPasswordError(undefined);

    if (!email.trim()) {
      setEmailError('Email wajib diisi.');
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Format email tidak valid.');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password wajib diisi.');
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError('Password minimal 8 karakter.');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMsg(null);

    if (!validate()) return;

    const res = await login({ email: email.trim(), password });

    if (res.success && res.data) {
      setSuccessMsg(`Selamat datang kembali, ${res.data.user.name}! Mengalihkan...`);
      setTimeout(() => {
        router.push(redirectPath);
      }, 900);
    } else {
      setServerError(res.error || 'Email atau password salah. Silakan coba lagi.');
    }
  };

  const handleGoogleLogin = async () => {
    setServerError(null);
    const res = await loginWithGoogle();
    if (res.success && res.data) {
      setSuccessMsg('Login dengan Google berhasil! Mengalihkan...');
      setTimeout(() => {
        router.push(redirectPath);
      }, 900);
    } else {
      setServerError(res.error || 'Gagal masuk dengan akun Google.');
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-5">
      
      {/* Top Logo */}
      <div className="flex justify-center">
        <Logo size="md" />
      </div>

      {/* Title & Subtitle matching Mockup 2 */}
      <div className="text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Selamat Datang Kembali
        </h2>
        <p className="text-xs text-[#64748B] mt-1 max-w-xs mx-auto">
          Masuk untuk melanjutkan belanja di Masga Print Store
        </p>
      </div>

      {/* Alerts */}
      {serverError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 rounded-xl bg-blue-50 border border-[#9ED9FF] text-[#1677FF] text-xs flex items-start gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        
        {/* Email Anda */}
        <TextInput
          type="email"
          placeholder="Email Anda"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError(undefined);
          }}
          leftIcon={<Mail className="w-4 h-4" />}
          error={emailError}
          autoComplete="email"
        />

        {/* Password */}
        <div>
          <PasswordInput
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            error={passwordError}
            autoComplete="current-password"
          />

          <div className="flex justify-end mt-1.5">
            <button
              type="button"
              onClick={() =>
                alert(
                  'Lupa Password?\nSilakan hubungi WhatsApp UMKM Masga Printing (0812-3456-7890) untuk bantuan reset akun Anda.'
                )
              }
              className="text-xs text-[#64748B] hover:text-[#1677FF] transition-colors cursor-pointer"
            >
              Lupa Password?
            </button>
          </div>
        </div>

        {/* Tombol Primer "Masuk" */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          pill
          isLoading={isLoading}
          className="mt-2"
        >
          Masuk
        </Button>
      </form>

      {/* Divider "── atau ──" */}
      <div className="relative my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F0]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-3 text-[#94A3B8]">atau</span>
        </div>
      </div>

      {/* Button "Lanjutkan dengan Google" (PPL-01A) */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isLoading}
        className="w-full py-2.5 px-4 rounded-full border border-[#E2E8F0] hover:bg-[#F8FAFC] text-xs sm:text-sm font-medium text-[#0F172A] flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-2xs disabled:opacity-60"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Lanjutkan dengan Google</span>
      </button>

      {/* Bottom Switch Link */}
      <div className="text-center pt-1">
        <p className="text-xs text-[#64748B]">
          Belum punya akun?{' '}
          <Link
            href={`/daftar${redirectPath !== '/' ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
            className="font-bold text-[#1677FF] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>

    </div>
  );
}
