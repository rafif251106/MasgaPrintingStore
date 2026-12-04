import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';

export const metadata: Metadata = {
  title: 'Masga Printing Store | Custom Sticker, Lebih Mudah, Lebih Dekat dengan Anda',
  description:
    'Platform e-commerce resmi Masga Printing Store untuk pemesanan stiker custom die cut, label kemasan, dan vinyl berkualitas tinggi UMKM.',
  icons: {
    icon: '/images/masga-favicon.png?v=2',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased scroll-smooth" suppressHydrationWarning>
      <body
        className="min-h-full flex flex-col bg-[#EAF4FF] text-[#0F172A]"
        suppressHydrationWarning
      >
        <AuthProvider>
          <CartProvider>
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Suspense fallback={null}>
              <Footer />
            </Suspense>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
