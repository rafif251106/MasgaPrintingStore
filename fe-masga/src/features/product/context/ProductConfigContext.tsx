'use client';

import React, { createContext, useContext, useState, useMemo, useCallback, ReactNode } from 'react';
import {
  ProductDetailData,
  ProductVariant,
  MaterialOption,
  DesignType,
  DesignTemplate,
  UploadedFileState,
  ProductConfigState,
  ProductConfigActions,
} from '../types';
import { useCart } from '@/context/CartContext';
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

  // 1. Initial State: Pilih varian aktif pertama secara cerdas
  const defaultVariant = useMemo(() => {
    return product.variants.find((v) => v.is_active && v.stock > 0) || product.variants[0] || null;
  }, [product.variants]);

  const defaultMaterial = useMemo(() => {
    return product.materials[0] || null;
  }, [product.materials]);

  const defaultDesignType = useMemo(() => {
    // Prioritaskan 'template' jika produk memiliki template tersedia,
    // karena pengguna tidak perlu upload file untuk mode template.
    return product.design_types.includes('template') ? 'template' : 'custom';
  }, [product.design_types]);

  const defaultTemplate = useMemo(() => {
    return product.design_templates[0] || null;
  }, [product.design_templates]);

  const [selectedVariant, setSelectedVariantState] = useState<ProductVariant | null>(defaultVariant);
  const [selectedMaterial, setSelectedMaterialState] = useState<MaterialOption | null>(defaultMaterial);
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
    const extra = selectedMaterial ? selectedMaterial.extraPrice : 0;
    return base + extra;
  }, [selectedVariant, selectedMaterial, product.price_min]);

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

  const setSelectedMaterial = useCallback((material: MaterialOption) => {
    setSelectedMaterialState(material);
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

    setIsAddingToCart(true);

    try {
      // Siapkan item cart dengan konfigurasi lengkap & integrasi API
      const success = await addToCart(
        {
          id: product.id,
          name: product.name,
          slug: product.slug,
          category: product.category,
          price: unitPrice,
          priceFormatted: unitPriceFormatted,
          imageUrl: product.imageUrl,
          stock: selectedVariant?.stock,
        },
        quantity,
        {
          variantId: selectedVariant?.id,
          designType,
          designTemplateId: designType === 'template' ? selectedTemplate?.id : null,
          designFileId: designType === 'custom' ? (uploadedFile?.serverFileId ?? null) : null,
          variant: selectedVariant,
          designTemplate: selectedTemplate,
          designFile: uploadedFile ? {
            original_name: uploadedFile.name,
            file_path: uploadedFile.previewUrl || uploadedFile.serverUrl || '',
            file_type: uploadedFile.extension,
            file_size_kb: Math.round(uploadedFile.sizeBytes / 1024),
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
        selectedMaterial,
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
        setSelectedMaterial,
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
