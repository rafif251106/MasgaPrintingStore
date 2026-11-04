'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '@/types/product';
import { useAuth } from './AuthContext';
import { useRouter } from 'next/navigation';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  totalCount: number;
  addToCart: (product: Product, quantity?: number) => boolean;
  removeFromCart: (productId: string | number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  // Default mock 2 items to match the "2" badge in the design mockup
  const [items, setItems] = useState<CartItem[]>([
    {
      product: {
        id: 1,
        name: 'Stiker Die Cut Astronaut',
        slug: 'stiker-die-cut-astronaut',
        category: 'Stiker Die Cut',
        price: 25000,
        priceFormatted: 'Rp 25.000',
        imageUrl: '/images/products/astronaut.webp',
      },
      quantity: 1,
    },
    {
      product: {
        id: 2,
        name: 'Stiker Logo Custom',
        slug: 'stiker-logo-custom',
        category: 'Stiker Label',
        price: 15000,
        priceFormatted: 'Rp 15.000',
        imageUrl: '/images/products/logo-custom.webp',
      },
      quantity: 1,
    },
  ]);

  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const totalCount = items.reduce((acc, curr) => acc + curr.quantity, 0);

  const addToCart = (product: Product, quantity = 1): boolean => {
    // Sesuai aturan PPL-04-04:
    // "Login hanya diminta saat menekan tombol keranjang atau checkout (redirect ke /login dengan parameter redirect)"
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return false;
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { product, quantity }];
    });
    return true;
  };

  const removeFromCart = (productId: string | number) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

