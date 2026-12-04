import React, { Suspense } from 'react';
import { Metadata } from 'next';
import AuthLayout from '@/components/auth/AuthLayout';
import RegisterForm from '@/components/auth/RegisterForm';
import { Loader2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Registrasi Pembeli | Masga Printing Store',
  description: 'Daftar akun baru di Masga Printing Store untuk kemudahan memesan stiker custom.',
};

export default function RegisterPage() {
  return (
    <AuthLayout>
      <Suspense
        fallback={
          <div className="p-12 flex justify-center items-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1677FF]" />
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
