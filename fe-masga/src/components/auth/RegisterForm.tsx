'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Logo from '@/components/ui/Logo';
import TextInput from '@/components/ui/TextInput';
import PasswordInput from '@/components/ui/PasswordInput';
import Button from '@/components/ui/Button';
import GoogleAuthButton from '@/components/auth/GoogleAuthButton';
import { User, Mail, Phone, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';

  const { register, isLoading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    passwordConfirmation?: string;
  }>({});

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const validate = () => {
    const errs: typeof errors = {};
    let valid = true;

    if (!name.trim()) {
      errs.name = 'Nama lengkap wajib diisi.';
      valid = false;
    }

    if (!email.trim()) {
      errs.email = 'Email wajib diisi.';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Format email tidak valid.';
      valid = false;
    }

    if (!password) {
      errs.password = 'Password wajib diisi.';
      valid = false;
    } else if (password.length < 8) {
      errs.password = 'Password minimal 8 karakter.';
      valid = false;
    }

    if (!passwordConfirmation) {
      errs.passwordConfirmation = 'Konfirmasi password wajib diisi.';
      valid = false;
    } else if (password !== passwordConfirmation) {
      errs.passwordConfirmation = 'Konfirmasi password harus sama dengan password.';
      valid = false;
    }

    setErrors(errs);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSuccessMsg(null);

    if (!validate()) return;

    const res = await register({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      password,
      password_confirmation: passwordConfirmation,
    });

    if (res.success && res.data) {
      setSuccessMsg(`Pendaftaran berhasil! Selamat datang, ${res.data.user.name}.`);
      setTimeout(() => {
        router.push(redirectPath);
      }, 1000);
    } else {
      if (res.errors) {
        const list = Object.values(res.errors).flat();
        setServerError(list.join('. ') || res.error || 'Pendaftaran gagal.');
      } else {
        setServerError(res.error || 'Pendaftaran gagal. Silakan coba lagi.');
      }
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-4">
      
      {/* Top Logo */}
      <div className="flex justify-center">
        <Logo size="md" />
      </div>

      {/* Title & Subtitle */}
      <div className="text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Daftar Akun Baru
        </h2>
        <p className="text-xs text-[#64748B] mt-1 max-w-xs mx-auto">
          Mulai pesan stiker custom berkualitas untuk brand Anda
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
      <form onSubmit={handleSubmit} className="space-y-3">
        
        {/* Nama Lengkap */}
        <TextInput
          type="text"
          placeholder="Nama Lengkap"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
          }}
          leftIcon={<User className="w-4 h-4" />}
          error={errors.name}
          autoComplete="name"
        />

        {/* Email */}
        <TextInput
          type="email"
          placeholder="Email Anda"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          leftIcon={<Mail className="w-4 h-4" />}
          error={errors.email}
          autoComplete="email"
        />

        {/* Nomor WhatsApp (Opsional) */}
        <TextInput
          type="tel"
          placeholder="Nomor WhatsApp / HP (opsional)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          leftIcon={<Phone className="w-4 h-4" />}
          helperText="Untuk konfirmasi pesanan dan update nomor resi pengiriman."
          autoComplete="tel"
        />

        {/* Password */}
        <PasswordInput
          placeholder="Password (minimal 8 karakter)"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
          autoComplete="new-password"
        />

        {/* Konfirmasi Password */}
        <PasswordInput
          placeholder="Konfirmasi Password"
          value={passwordConfirmation}
          onChange={(e) => {
            setPasswordConfirmation(e.target.value);
            if (errors.passwordConfirmation)
              setErrors((prev) => ({ ...prev, passwordConfirmation: undefined }));
          }}
          error={errors.passwordConfirmation}
          autoComplete="new-password"
        />

        {/* Tombol Primer "Daftar" */}
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          pill
          isLoading={isLoading}
          className="mt-2"
        >
          Daftar
        </Button>
      </form>

      {/* Divider */}
      <div className="relative my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E2E8F0]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-3 text-[#94A3B8]">atau</span>
        </div>
      </div>

      {/* Button "Lanjutkan dengan Google" (PPL-01A) */}
      <GoogleAuthButton
        onSuccess={() => {
          setSuccessMsg('Pendaftaran Google berhasil!');
          router.push(redirectPath);
        }}
        onError={(message) => {
          setServerError(message);
          setSuccessMsg(null);
        }}
      />

      {/* Bottom Switch Link */}
      <div className="text-center pt-1">
        <p className="text-xs text-[#64748B]">
          Sudah punya akun?{' '}
          <Link
            href={`/login${redirectPath !== '/' ? `?redirect=${encodeURIComponent(redirectPath)}` : ''}`}
            className="font-bold text-[#1677FF] hover:underline"
          >
            Masuk
          </Link>
        </p>
      </div>

    </div>
  );
}
