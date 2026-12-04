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
import AuthFormSkeleton from '@/components/auth/AuthFormSkeleton';
import { Mail, AlertCircle, CheckCircle2, ArrowLeft, KeyRound } from 'lucide-react';
import { authService } from '@/services/authService';

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/';

  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);

  const [serverError, setServerError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [recoveryStep, setRecoveryStep] = useState<'email' | 'code' | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const [isRecoveryLoading, setIsRecoveryLoading] = useState(false);

  const sendRecoveryCode = async () => {
    setRecoveryError(null);
    setRecoveryMessage(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recoveryEmail.trim())) {
      setRecoveryError('Masukkan alamat email yang valid.');
      return;
    }

    setIsRecoveryLoading(true);
    const response = await authService.requestPasswordReset(recoveryEmail.trim());
    setIsRecoveryLoading(false);

    if (response.success) {
      setRecoveryStep('code');
      setRecoveryMessage('Jika email terdaftar, kode konfirmasi sudah dikirim. Periksa kotak masuk atau folder spam.');
    } else {
      setRecoveryError(response.error || 'Kode konfirmasi belum dapat dikirim. Coba lagi.');
    }
  };

  const handleSendRecoveryCode = (event: React.FormEvent) => {
    event.preventDefault();
    void sendRecoveryCode();
  };

  const handlePasswordReset = async (event: React.FormEvent) => {
    event.preventDefault();
    setRecoveryError(null);
    setRecoveryMessage(null);

    if (!/^\d{6}$/.test(recoveryCode)) {
      setRecoveryError('Masukkan kode konfirmasi 6 digit.');
      return;
    }
    if (newPassword.length < 8) {
      setRecoveryError('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setRecoveryError('Konfirmasi password tidak sama.');
      return;
    }

    setIsRecoveryLoading(true);
    const response = await authService.resetPassword({
      email: recoveryEmail.trim(),
      code: recoveryCode,
      password: newPassword,
      password_confirmation: confirmNewPassword,
    });
    setIsRecoveryLoading(false);

    if (response.success) {
      setRecoveryStep(null);
      setPassword('');
      setEmail(recoveryEmail.trim());
      setSuccessMsg(response.data?.message || 'Password berhasil diperbarui. Silakan masuk.');
      setRecoveryCode('');
      setNewPassword('');
      setConfirmNewPassword('');
    } else {
      setRecoveryError(response.error || 'Kode konfirmasi tidak valid atau sudah kedaluwarsa.');
    }
  };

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

  if (isLoading || (recoveryStep && isRecoveryLoading)) {
    return (
      <AuthFormSkeleton
        title="Memproses autentikasi..."
        fieldCount={recoveryStep === 'code' ? 3 : 2}
      />
    );
  }

  if (recoveryStep) {
    return (
      <div className="space-y-5 p-6 sm:p-8">
        <div className="flex justify-center">
          <Logo size="md" mobileFull />
        </div>

        <div className="text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#1677FF]">
            {recoveryStep === 'email' ? <Mail className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
          </div>
          <h2 className="mt-4 text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
            {recoveryStep === 'email' ? 'Lupa Password?' : 'Masukkan Kode Konfirmasi'}
          </h2>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-[#64748B]">
            {recoveryStep === 'email'
              ? 'Kami akan mengirim kode konfirmasi ke email akun Anda.'
              : `Kode dikirim ke ${recoveryEmail}. Kode berlaku selama 10 menit.`}
          </p>
        </div>

        {recoveryError && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{recoveryError}</span>
          </div>
        )}

        {recoveryMessage && (
          <div role="status" className="flex items-start gap-2 rounded-xl border border-[#9ED9FF] bg-blue-50 p-3 text-xs font-medium text-[#1677FF]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{recoveryMessage}</span>
          </div>
        )}

        {recoveryStep === 'email' ? (
          <form onSubmit={handleSendRecoveryCode} noValidate className="space-y-4">
            <TextInput
              label="Email akun"
              type="email"
              placeholder="Email Anda"
              value={recoveryEmail}
              onChange={(event) => setRecoveryEmail(event.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              autoComplete="email"
            />
            <Button type="submit" fullWidth isLoading={isRecoveryLoading}>
              Kirim Kode Konfirmasi
            </Button>
          </form>
        ) : (
          <form onSubmit={handlePasswordReset} noValidate className="space-y-3.5">
            <TextInput
              label="Kode konfirmasi"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6 digit kode"
              value={recoveryCode}
              onChange={(event) => setRecoveryCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              leftIcon={<KeyRound className="h-4 w-4" />}
            />
            <PasswordInput
              label="Password baru"
              placeholder="Minimal 8 karakter"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
            />
            <PasswordInput
              label="Konfirmasi password baru"
              placeholder="Ulangi password baru"
              value={confirmNewPassword}
              onChange={(event) => setConfirmNewPassword(event.target.value)}
              autoComplete="new-password"
            />
            <Button type="submit" fullWidth isLoading={isRecoveryLoading}>
              Simpan Password Baru
            </Button>
            <button
              type="button"
              onClick={() => void sendRecoveryCode()}
              disabled={isRecoveryLoading}
              className="w-full py-1 text-xs font-semibold text-[#1677FF] transition-colors hover:text-[#0F6AF0] disabled:opacity-50"
            >
              Kirim ulang kode
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => {
            setRecoveryStep(null);
            setRecoveryError(null);
            setRecoveryMessage(null);
          }}
          className="flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#64748B] transition-colors hover:text-[#1677FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke login
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 space-y-5">
      
      {/* Top Logo */}
      <div className="flex justify-center">
        <Logo size="md" mobileFull />
      </div>

      {/* Title & Subtitle matching Mockup 2 */}
      <div className="text-center">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Selamat Datang Kembali
        </h2>
        <p className="text-xs text-[#64748B] mt-1 max-w-xs mx-auto">
          Masuk untuk melanjutkan belanja di Masga Printing Store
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
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        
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
              onClick={() => {
                setRecoveryEmail(email.trim());
                setRecoveryStep('email');
                setRecoveryError(null);
                setRecoveryMessage(null);
              }}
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
      <GoogleAuthButton
        onSuccess={() => {
          setSuccessMsg('Login dengan Google berhasil! Mengalihkan...');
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
