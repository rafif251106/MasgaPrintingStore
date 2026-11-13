'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import {
  CartItem,
  CartItemVariant,
  CartItemDesignTemplate,
  CartItemDesignFile,
  CartSummary,
} from '@/types/cart';
import { Product } from '@/types/product';
import { cartService } from '@/services/cartService';

export interface AddToCartOptions {
  variantId?: number;
  designType?: 'template' | 'custom';
  designTemplateId?: number | null;
  designFileId?: number | null;
  variant?: Partial<CartItemVariant> | null;
  designTemplate?: Partial<CartItemDesignTemplate> | null;
  designFile?: Partial<CartItemDesignFile> | null;
}

interface CartContextType {
  items: CartItem[];
  cartSummary: CartSummary;
  totalCount: number;
  totalPrice: number;
  totalWeightGram: number;
  isLoading: boolean;
  error: string | null;
  refreshCart: () => Promise<void>;
  addToCart: (product: Product, quantity?: number, options?: AddToCartOptions) => Promise<boolean>;
  updateQuantity: (itemId: number, quantity: number) => Promise<boolean>;
  removeFromCart: (itemId: number | string) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'masga_cart_items';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
const [cartSummary, setCartSummary] = useState<CartSummary>({
  subtotal: 0,
  discount_total: 0,
  grand_total: 0,
  has_discount: false,
});
const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { token, isAuthenticated } = useAuth();
  const router = useRouter();

  // 1. Fetch Cart from Backend or LocalStorage
  const refreshCart = useCallback(async () => {
    if (!token) {
      setCartSummary({
        subtotal: 0,
        discount_total: 0,
        grand_total: 0,
        has_discount: false,
      });
      try {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          setItems(JSON.parse(stored));
        } else {
          setItems([]);
        }
      } catch {
        setItems([]);
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await cartService.getCart(token);
      if (res.success && res.data) {
        setItems(res.data);
        setCartSummary(
          res.summary ?? {
            subtotal: 0,
            discount_total: 0,
            grand_total: 0,
            has_discount: false,
          }
        );
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(res.data));
        } catch {
          // Ignore local storage error
        }
      } else {
        // Fallback to local storage if API call returned non-success
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) setItems(JSON.parse(stored));
      }
    } catch (err: unknown) {
      console.warn('Gagal memuat keranjang dari API, menggunakan penyimpanan lokal:', err);
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored));
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // Load cart asynchronously when token changes
  useEffect(() => {
    let active = true;

    async function loadData() {
      if (!token) {
        setCartSummary({
          subtotal: 0,
          discount_total: 0,
          grand_total: 0,
          has_discount: false,
        });
      
        try {
          const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (active) setItems(stored ? JSON.parse(stored) : []);
        } catch {
          if (active) setItems([]);
        }
        return;
      }

      setIsLoading(true);
      setError(null);
      try {
        const res = await cartService.getCart(token);
        if (!active) return;
        if (res.success && res.data) {
          setItems(res.data);
          setCartSummary(
            res.summary ?? {
              subtotal: 0,
              discount_total: 0,
              grand_total: 0,
              has_discount: false,
            }
          );
        
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(res.data));
          } catch {
            // Ignore storage write error
          }
        } else {
          const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
          if (stored) setItems(JSON.parse(stored));
        }
      } catch (err: unknown) {
        if (!active) return;
        console.warn('Gagal memuat keranjang dari API, menggunakan penyimpanan lokal:', err);
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) setItems(JSON.parse(stored));
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [token]);

  // Save to local storage whenever items state changes
  const saveItemsLocally = (newItems: CartItem[]) => {
    setItems(newItems);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newItems));
    } catch {
      // Ignore
    }
  };

  // 2. Add Item to Cart
  const addToCart = useCallback(
    async (product: Product, quantity = 1, options?: AddToCartOptions): Promise<boolean> => {
      // Rule PPL-04-04 & PPL-07: Redirect to login if user is not authenticated
      if (!isAuthenticated) {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
        router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
        return false;
      }

      const numProductId = typeof product.id === 'number' ? product.id : parseInt(String(product.id), 10) || undefined;
      const variantId = options?.variantId ?? product.defaultVariantId;
      // resolvedVariantId: gunakan variant yang dipilih; jika tidak ada, biarkan undefined
      // agar backend mengambil variant pertama yang aktif via prepareForValidation()
      const resolvedVariantId = variantId ?? undefined;
      // fallbackVariantId: untuk offline local state, harus selalu number
      const fallbackVariantId = variantId ?? 0;
      const designType = options?.designType || 'template';
      const designTemplateId = options?.designTemplateId ?? product.defaultTemplateId ?? null;
      const designFileId = options?.designFileId ?? null;

      // Real API Call if authenticated
      if (token) {
        setIsLoading(true);
        const res = await cartService.addToCart(
          {
            product_id: numProductId,
            variant_id: resolvedVariantId,
            design_type: designType,
            design_template_id: designTemplateId,
            design_file_id: designFileId,
            quantity,
          },
          token
        );
        setIsLoading(false);

        if (res.success && res.data) {
          await refreshCart();
          return true;
        } else {
          setError(res.error || 'Gagal menambahkan produk ke keranjang belanja.');
          return false;
        }
      }

      // Offline / Local state fallback
      const price = typeof product.price === 'number' ? product.price : 0;
      const fallbackVariant: CartItemVariant = {
        id: options?.variant?.id ?? fallbackVariantId,
        product_id: options?.variant?.product_id ?? (typeof product.id === 'number' ? product.id : 1),
        size_label: options?.variant?.size_label ?? 'Standar',
        width_mm: options?.variant?.width_mm ?? 50,
        height_mm: options?.variant?.height_mm ?? 50,
        weight_gram: options?.variant?.weight_gram ?? 2,
        price: options?.variant?.price ?? price,
        stock: options?.variant?.stock ?? 100,
        is_active: options?.variant?.is_active ?? true,
        product: {
          id: typeof product.id === 'number' ? product.id : 1,
          name: product.name,
          slug: product.slug,
          image_url: product.imageUrl,
        },
      };

      const fallbackTemplate: CartItemDesignTemplate | null = options?.designTemplate
        ? {
            id: options.designTemplate.id ?? (designTemplateId ?? 1),
            name: options.designTemplate.name ?? '',
            image_url: options.designTemplate.image_url ?? '',
          }
        : null;

      const fallbackFile: CartItemDesignFile | null = options?.designFile
        ? {
            id: options.designFile.id ?? (designFileId ?? Date.now()),
            original_name: options.designFile.original_name ?? '',
            file_path: options.designFile.file_path ?? '',
            file_type: options.designFile.file_type,
            file_size_kb: options.designFile.file_size_kb,
          }
        : null;

      const newItem: CartItem = {
        id: Date.now(),
        variant_id: fallbackVariantId,
        design_type: designType,
        design_template_id: designTemplateId,
        design_file_id: designFileId,
        quantity,
        product_name: product.name,
        product_image: product.imageUrl,
        unit_price: price,
        variant: fallbackVariant,
        design_template: fallbackTemplate,
        design_file: fallbackFile,
      };

      const existingIndex = items.findIndex(
        (it) =>
          it.variant_id === variantId &&
          it.design_type === designType &&
          it.design_template_id === designTemplateId &&
          it.design_file_id === designFileId
      );

      let updatedList: CartItem[];
      if (existingIndex > -1) {
        updatedList = items.map((it, idx) =>
          idx === existingIndex ? { ...it, quantity: Math.min(99, it.quantity + quantity) } : it
        );
      } else {
        updatedList = [...items, newItem];
      }

      saveItemsLocally(updatedList);
      return true;
    },
    [isAuthenticated, token, router, refreshCart, items]
  );

  // 3. Update Item Quantity
  const updateQuantity = useCallback(
    async (itemId: number, quantity: number): Promise<boolean> => {
      if (quantity < 1 || quantity > 99) return false;

      // Optimistic update
      const prevItems = [...items];
      const nextItems = items.map((it) => (it.id === itemId ? { ...it, quantity } : it));
      saveItemsLocally(nextItems);

      if (token) {
        const res = await cartService.updateQuantity(itemId, { quantity }, token);
      
        if (!res.success) {
          saveItemsLocally(prevItems);
          setError(res.error || 'Gagal memperbarui jumlah item.');
          return false;
        }
      
        await refreshCart();
      }

      return true;
    },
    [items, token, refreshCart]
  );

  // 4. Remove Item from Cart
  const removeFromCart = useCallback(
    async (itemId: number | string): Promise<boolean> => {
      const idNum = Number(itemId);
      const itemToRemove = items.find((it) => it.id === idNum);
      const prevItems = [...items];
      const nextItems = items.filter((it) => it.id !== idNum);
      saveItemsLocally(nextItems);

      if (token) {
        const res = await cartService.deleteItem(idNum, token);
        if (!res.success) {
          saveItemsLocally(prevItems);
          setError(res.error || 'Gagal menghapus item dari keranjang.');
          return false;
        }

        // Hapus file desain di Cloudinary setelah item berhasil dihapus dari keranjang
        if (itemToRemove?.design_type === 'custom' && itemToRemove.design_file_id) {
          await cartService.deleteDesignFile(itemToRemove.design_file_id, token);
        }
        
        await refreshCart();
      }

      return true;
    },
    [items, token, refreshCart]
  );

  // 5. Clear Entire Cart
  const clearCart = useCallback(async (): Promise<boolean> => {
    const prevItems = [...items];
    saveItemsLocally([]);

    if (token) {
      const res = await cartService.clearCart(token);
      if (!res.success) {
        saveItemsLocally(prevItems);
        setError(res.error || 'Gagal mengosongkan keranjang.');
        return false;
      }

      // Hapus semua file desain custom di Cloudinary setelah keranjang dikosongkan
      const customFiles = prevItems.filter(
        (it) => it.design_type === 'custom' && it.design_file_id
      );
      for (const item of customFiles) {
        if (item.design_file_id) {
          await cartService.deleteDesignFile(item.design_file_id, token);
        }
      }
      
      await refreshCart();
    }

    return true;
  }, [items, token, refreshCart]);

  // Derived Metrics
  const totalCount = items.reduce((acc, curr) => acc + (curr.quantity || 0), 0);

  const totalPrice = items.reduce((acc, curr) => {
    const unitPrice =
      curr.unit_price ??
      (curr.variant?.price !== undefined ? Number(curr.variant.price) : 0);
    return acc + unitPrice * (curr.quantity || 0);
  }, 0);

  const totalWeightGram = items.reduce((acc, curr) => {
    const weight = curr.variant?.weight_gram ? Number(curr.variant.weight_gram) : 2;
    return acc + weight * (curr.quantity || 0);
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartSummary,
        totalCount,
        totalPrice,
        totalWeightGram,
        isLoading,
        error,
        refreshCart,
        addToCart,
        updateQuantity,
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
