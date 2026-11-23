'use client';

import React, { createContext, useContext, useState, useMemo, useCallback, ReactNode } from 'react';
import {
  ProductDetailData,
  ProductVariant,
  DesignType,
  DesignTemplate,
  UploadedFileState,
  ProductConfigState,
  ProductConfigActions,
} from '../types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { designUploadService } from '../services/designUploadService';
import { formatRupiah } from '@/lib/api';

export interface ProductConfigContextType extends ProductConfigState, ProductConfigActions {
  product: ProductDetailData;
  isAddingToCart: boolean;
  successNotification: string | null;
  clearSuccessNotification: () => void;
}

const ProductConfigContext = createContext<ProductConfigContextType | undefined>(undefined);

interface ProductConfigProviderProps {
  product: ProductDetailData;
  children: ReactNode;
}

export function ProductConfigProvider({ product, children }: ProductConfigProviderProps) {
  const { addToCart } = useCart();
  const { isAuthenticated, token } = useAuth();

  // Pilih otomatis hanya jika tepat satu varian yang bisa dibeli.
  const defaultVariant = useMemo(() => {
    if (product.variants.length !== 1) return null;
    const onlyVariant = product.variants[0];
    return onlyVariant.is_active && onlyVariant.stock > 0 ? onlyVariant : null;
  }, [product.variants]);

  const defaultDesignType = useMemo(() => {
    // Prioritaskan 'template' jika produk memiliki template tersedia,
    // karena pengguna tidak perlu upload file untuk mode template.
    return product.design_types.includes('template') ? 'template' : 'custom';
  }, [product.design_types]);

  const defaultTemplate = useMemo(() => {
    return product.design_templates[0] || null;
  }, [product.design_templates]);

  const [selectedVariant, setSelectedVariantState] = useState<ProductVariant | null>(defaultVariant);
  const [designType, setDesignTypeState] = useState<DesignType>(defaultDesignType);
  const [selectedTemplate, setSelectedTemplateState] = useState<DesignTemplate | null>(defaultTemplate);
  const [uploadedFile, setUploadedFileState] = useState<UploadedFileState | null>(null);
  const [quantity, setQuantityState] = useState<number>(1);
  const [notes, setNotesState] = useState<string>('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isAddingToCart, setIsAddingToCart] = useState<boolean>(false);
  const [successNotification, setSuccessNotification] = useState<string | null>(null);

  // Sync default jika product berganti (React recommended pattern without effect)
  const [prevProductId, setPrevProductId] = useState<string | number>(product.id);
  if (prevProductId !== product.id) {
    setPrevProductId(product.id);
    setSelectedVariantState(defaultVariant);
  }

  // 2. Kalkulasi Reaktif Real-Time
  const unitPrice = useMemo(() => {
    const base = selectedVariant ? selectedVariant.price : product.price_min || 0;
    return base;
  }, [selectedVariant, product.price_min]);

  const totalPrice = useMemo(() => {
    return unitPrice * Math.max(1, quantity);
  }, [unitPrice, quantity]);

  const unitPriceFormatted = useMemo(() => formatRupiah(unitPrice), [unitPrice]);
  const totalPriceFormatted = useMemo(() => formatRupiah(totalPrice), [totalPrice]);

  const stockRemaining = selectedVariant ? selectedVariant.stock : 0;
  const isInStock = stockRemaining > 0;

  // 3. Action Handlers
  const setSelectedVariant = useCallback((variant: ProductVariant) => {
    setSelectedVariantState(variant);
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next.variant;
      delete next.quantity;
      return next;
    });
  }, []);

  const setDesignType = useCallback((type: DesignType) => {
    setDesignTypeState(type);
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next.design;
      return next;
    });
  }, []);

  const setSelectedTemplate = useCallback((template: DesignTemplate) => {
    setSelectedTemplateState(template);
    setValidationErrors((prev) => {
      const next = { ...prev };
      delete next.design;
      return next;
    });
  }, []);

  const setUploadedFile = useCallback((fileState: UploadedFileState | null) => {
    setUploadedFileState(fileState);
    if (fileState) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next.design;
        return next;
      });
    }
  }, []);

  const removeUploadedFile = useCallback(() => {
    setUploadedFileState(null);
  }, []);

  const setQuantity = useCallback(
    (qty: number) => {
      const safeQty = Math.max(1, isNaN(qty) ? 1 : qty);
      if (selectedVariant && safeQty > selectedVariant.stock) {
        setQuantityState(selectedVariant.stock);
        setValidationErrors((prev) => ({
          ...prev,
          quantity: `Jumlah pesanan melebihi stok yang tersedia (${selectedVariant.stock} pcs).`,
        }));
      } else {
        setQuantityState(safeQty);
        setValidationErrors((prev) => {
          const next = { ...prev };
          delete next.quantity;
          return next;
        });
      }
    },
    [selectedVariant]
  );

  const incrementQuantity = useCallback(() => {
    if (!selectedVariant) return;
    if (quantity < selectedVariant.stock) {
      setQuantity(quantity + 1);
    } else {
      setValidationErrors((prev) => ({
        ...prev,
        quantity: `Stok maksimal untuk varian ini adalah ${selectedVariant.stock} pcs.`,
      }));
    }
  }, [quantity, selectedVariant, setQuantity]);

  const decrementQuantity = useCallback(() => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  }, [quantity, setQuantity]);

  const setNotes = useCallback((newNotes: string) => {
    setNotesState(newNotes);
  }, []);

  // 4. Validasi Ketat Form Sebelum Checkout/Add to Cart
  const validateConfig = useCallback((): boolean => {
    const errors: Record<string, string> = {};

    if (!selectedVariant) {
      errors.variant = 'Silakan pilih varian ukuran stiker terlebih dahulu.';
    } else if (selectedVariant.stock <= 0) {
      errors.variant = 'Varian ukuran yang dipilih saat ini sedang habis.';
    }

    if (selectedVariant && quantity > selectedVariant.stock) {
      errors.quantity = `Jumlah pesanan (${quantity}) melebihi stok yang tersedia (${selectedVariant.stock}).`;
    }

    if (quantity < 1) {
      errors.quantity = 'Jumlah pesanan minimal adalah 1 pcs.';
    }

    if (designType === 'custom') {
      if (!uploadedFile) {
        errors.design = 'Wajib mengunggah file desain (JPG, PNG, atau PDF) untuk opsi Custom.';
      } else if (uploadedFile.uploadStatus === 'error') {
        errors.design = uploadedFile.errorMessage || 'File desain yang diunggah belum valid.';
      }
    } else if (designType === 'template') {
      if (!selectedTemplate) {
        errors.design = 'Silakan pilih salah satu template desain yang tersedia.';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [selectedVariant, quantity, designType, uploadedFile, selectedTemplate]);

  // 5. Eksekusi Tambah ke Keranjang Belanja
  const handleAddToCart = useCallback(async (): Promise<boolean> => {
    const isValid = validateConfig();
    if (!isValid) return false;

    const productForCart = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      category: product.category,
      price: unitPrice,
      priceFormatted: unitPriceFormatted,
      imageUrl: product.imageUrl,
      stock: selectedVariant?.stock,
    };

    // Let the cart action redirect unauthenticated shoppers before uploading any file.
    if (!isAuthenticated) {
      await addToCart(productForCart, quantity, {
        variantId: selectedVariant?.id,
        designType,
        designTemplateId: designType === 'template' ? selectedTemplate?.id : null,
        variant: selectedVariant,
      });
      return false;
    }

    setIsAddingToCart(true);

    try {
      let fileForCart = uploadedFile;
      if (designType === 'custom' && uploadedFile && !uploadedFile.serverFileId) {
        if (!token) {
          setValidationErrors((current) => ({ ...current, design: 'Sesi login tidak ditemukan. Silakan masuk kembali.' }));
          setIsAddingToCart(false);
          return false;
        }

        setUploadedFileState({ ...uploadedFile, uploadStatus: 'uploading', errorMessage: undefined });
        const uploadResult = await designUploadService.uploadFile(uploadedFile.file, token);
        if (!uploadResult.success || !uploadResult.data) {
          const message = uploadResult.error || 'File desain gagal diunggah.';
          setUploadedFileState({ ...uploadedFile, uploadStatus: 'idle', errorMessage: message });
          setValidationErrors((current) => ({ ...current, design: message }));
          setIsAddingToCart(false);
          return false;
        }

        fileForCart = {
          ...uploadedFile,
          uploadStatus: 'uploaded',
          uploadProgress: 100,
          serverFileId: uploadResult.data.id,
          serverUrl: uploadResult.data.file_url ?? uploadResult.data.file_path,
          errorMessage: undefined,
        };
        setUploadedFileState(fileForCart);
      }

      const success = await addToCart(
        productForCart,
        quantity,
        {
          variantId: selectedVariant?.id,
          designType,
          designTemplateId: designType === 'template' ? selectedTemplate?.id : null,
          designFileId: designType === 'custom' ? (fileForCart?.serverFileId ?? null) : null,
          variant: selectedVariant,
          designTemplate: selectedTemplate,
          designFile: designType === 'custom' && fileForCart ? {
            id: fileForCart.serverFileId,
            original_name: fileForCart.name,
            file_path: fileForCart.serverUrl || fileForCart.previewUrl || '',
            file_type: fileForCart.file.type || fileForCart.extension,
            file_size_kb: Math.round(fileForCart.sizeBytes / 1024),
          } : null,
        }
      );

      setIsAddingToCart(false);

      if (success) {
        const summaryMsg = `Berhasil menambahkan ${quantity} pcs "${product.name}" (${selectedVariant?.size_label}) ke keranjang!`;
        setSuccessNotification(summaryMsg);
        // Auto clear toast setelah 4 detik
        setTimeout(() => {
          setSuccessNotification(null);
        }, 4000);
      }

      return success;
    } catch (e) {
      setIsAddingToCart(false);
      console.error('Gagal menambahkan ke keranjang:', e);
      return false;
    }
  }, [
    validateConfig,
    addToCart,
    isAuthenticated,
    token,
    product,
    selectedVariant,
    unitPrice,
    unitPriceFormatted,
    quantity,
    designType,
    selectedTemplate,
    uploadedFile,
  ]);

  const clearSuccessNotification = useCallback(() => {
    setSuccessNotification(null);
  }, []);

  return (
    <ProductConfigContext.Provider
      value={{
        product,
        selectedVariant,
        designType,
        selectedTemplate,
        uploadedFile,
        quantity,
        notes,
        unitPrice,
        totalPrice,
        unitPriceFormatted,
        totalPriceFormatted,
        isInStock,
        stockRemaining,
        validationErrors,
        isAddingToCart,
        successNotification,
        clearSuccessNotification,
        setSelectedVariant,
        setDesignType,
        setSelectedTemplate,
        setUploadedFile,
        removeUploadedFile,
        setQuantity,
        incrementQuantity,
        decrementQuantity,
        setNotes,
        validateConfig,
        handleAddToCart,
      }}
    >
      {children}
    </ProductConfigContext.Provider>
  );
}

export function useProductConfig(): ProductConfigContextType {
  const context = useContext(ProductConfigContext);
  if (!context) {
    throw new Error('useProductConfig must be used within a ProductConfigProvider');
  }
  return context;
}
