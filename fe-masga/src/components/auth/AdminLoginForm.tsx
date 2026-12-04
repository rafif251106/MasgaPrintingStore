'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import TextInput from '@/components/ui/TextInput';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import Logo from '@/components/ui/Logo';
import AuthFormSkeleton from '@/components/auth/AuthFormSkeleton';
import { Shield, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function AdminLoginForm() {
  const router = useRouter();
  const { adminLogin, isLoading, isAuthenticated, isAdmin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated && isAdmin && !successMsg) {
      router.replace('/officemsga');
    }
  }, [isAdmin, isAuthenticated, isLoading, router, successMsg]);

  if (isLoading) {
    return <AuthFormSkeleton title="Memuat akses admin..." />;
  }

  const validate = () => {
    let valid = true;
    setEmailError(undefined);
    setPasswordError(undefined);

    if (!email.trim()) {
      setEmailError('Email admin wajib diisi.');
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Format email tidak valid.');
      valid = false;
    }

    if (!password) {
      setPasswordError('Password admin wajib diisi.');
      valid = false;
    }

    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMsg(null);

    if (!validate()) return;

    const res = await adminLogin({
      email: email.trim(),
      password,
      remember: rememberMe,
    });

    if (res.success && res.data) {
      setSuccessMsg(`Login admin berhasil! Mengarahkan ke dashboard...`);
      setTimeout(() => {
        router.push('/officemsga');
      }, 900);
    } else {
      setServerError(
        res.error ||
          'Akses ditolak: Kredensial tidak valid atau akun tidak memiliki hak akses admin.'
      );
    }
  };

  return (
    <div className="p-6 sm:p-8">
      <div className="space-y-5">
        <div className="flex justify-center">
          <Logo size="md" mobileFull />
        </div>

        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5E8FF] bg-[#EAF4FF] px-3 py-1.5 text-[11px] font-semibold text-[#1677FF]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Masga
          </div>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            Masuk ke Panel Admin
          </h2>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#64748B] sm:text-sm">
            Kelola katalog, pesanan, dan pengaturan Masga Printing Store.
          </p>
        </div>

        {/* Alerts */}
        {serverError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {successMsg && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-[#9ED9FF] bg-blue-50 p-3 text-xs text-[#1677FF]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          
          {/* Email Admin */}
          <TextInput
            label="Email Anda"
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
          <PasswordInput
            label="Password"
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            error={passwordError}
            autoComplete="current-password"
          />

          <div className="flex items-center pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#1677FF] focus:ring-[#1677FF]"
              />
              <span className="text-xs text-[#475569]">Ingat saya</span>
            </label>
          </div>

          {/* Tombol Primer "Masuk sebagai Admin" */}
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            isLoading={isLoading}
            className="mt-1 py-3"
          >
            Masuk sebagai Admin
          </Button>
        </form>

        <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-center">
          <p className="text-[11px] text-[#64748B]">
            Halaman ini khusus untuk pengelola toko.
          </p>
        </div>

      </div>

    </div>
  );
}

