import React from 'react';
import { Metadata } from 'next';
import AuthLayout from '@/components/auth/AuthLayout';
import AdminLoginForm from '@/components/auth/AdminLoginForm';

export const metadata: Metadata = {
  title: 'Login Admin Penjual | Masga Printing Store',
  description: 'Halaman masuk khusus pengelola toko dan admin UMKM Masga Printing.',
};

export default function AdminLoginPage() {
  return (
    <AuthLayout isAdmin={true}>
      <AdminLoginForm />
    </AuthLayout>
  );
}

