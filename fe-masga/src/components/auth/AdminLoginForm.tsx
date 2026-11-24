'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import TextInput from '@/components/ui/TextInput';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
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

  const fillDefaultAdmin = () => {
    setEmail('admin@masgaprinting.test');
    setPassword('admin12345');
    setServerError(null);
  };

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
    <div className="relative">
      <div className="p-6 sm:p-8 space-y-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-md bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#1D4ED8]">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Masga
          </div>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#0F172A]">
            Masuk ke panel admin
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            Kelola toko dan pesanan Masga Print Store.
          </p>
        </div>

        {/* Alerts */}
        {serverError && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{serverError}</span>
          </div>
        )}

        {successMsg && (
          <div role="status" className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Admin */}
          <TextInput
            label="Email"
            type="email"
            placeholder="nama@contoh.com"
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
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            error={passwordError}
            autoComplete="current-password"
          />

          <div className="flex items-center justify-between pt-0.5">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] text-[#1677FF] focus:ring-[#1677FF]"
              />
              <span className="text-sm text-[#475569]">Ingat saya</span>
            </label>

            <button
              type="button"
              onClick={fillDefaultAdmin}
              className="text-xs font-medium text-[#475569] underline-offset-4 hover:text-[#1677FF] hover:underline"
              title="Isi kredensial default admin seeder"
            >
              Isi akun demo
            </button>
          </div>

          {/* Tombol Primer "Masuk sebagai Admin" */}
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            pill={false}
            isLoading={isLoading}
            className="mt-1 py-3"
          >
            Masuk sebagai Admin
          </Button>
        </form>

        <div className="border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
          Akses khusus pengelola toko.
        </div>

      </div>

    </div>
  );
}

