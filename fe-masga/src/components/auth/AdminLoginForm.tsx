'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import TextInput from '@/components/ui/TextInput';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import { Shield, Mail, AlertCircle, CheckCircle2, Lock } from 'lucide-react';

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
      
      {/* Decorative Blue Top Wave Banner on Card Header (matching Image 1 Mockup 3) */}
      <div className="h-28 bg-gradient-to-r from-[#1677FF] via-[#22A6FF] to-[#1677FF] relative overflow-hidden flex items-center justify-center">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/20 rounded-full blur-xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-[#0B57CC]/30 rounded-full blur-lg pointer-events-none" />

        {/* Shield Icon with Padlock in Center */}
        <div className="relative z-10 w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center text-[#1677FF] border-2 border-white translate-y-4">
          <div className="relative">
            <Shield className="w-8 h-8 fill-[#1677FF]/10 text-[#1677FF]" />
            <Lock className="w-4 h-4 text-[#1677FF] absolute inset-0 m-auto" />
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 pt-8 space-y-4">
        
        {/* Title & Subtitle */}
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            Masuk ke Panel Admin
          </h2>
          <p className="text-xs text-[#64748B] mt-1 max-w-xs mx-auto">
            Kelola toko dan pesanan Masga Print Store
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
          
          {/* Email Admin */}
          <TextInput
            type="email"
            placeholder="Email Admin"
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
            placeholder="Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(undefined);
            }}
            error={passwordError}
            autoComplete="current-password"
          />

          {/* Checkbox Ingat Saya & Quick Demo Admin */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#CBD5E1] text-[#1677FF] focus:ring-[#1677FF]"
              />
              <span className="text-xs text-[#64748B]">Ingat saya</span>
            </label>

            <button
              type="button"
              onClick={fillDefaultAdmin}
              className="text-[11px] text-[#1677FF] hover:underline"
              title="Isi kredensial default admin seeder"
            >
              Isi Default Admin
            </button>
          </div>

          {/* Tombol Primer "Masuk sebagai Admin" */}
          <Button
            type="submit"
            variant="primary"
            size="md"
            fullWidth
            pill
            isLoading={isLoading}
            className="mt-2"
          >
            Masuk sebagai Admin
          </Button>
        </form>

        {/* Footer Note "Akses khusus pengelola toko" */}
        <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-center gap-1.5 text-xs text-[#64748B]">
          <Shield className="w-3.5 h-3.5 text-[#1677FF]" />
          <span>Akses khusus pengelola toko</span>
        </div>

      </div>

    </div>
  );
}

