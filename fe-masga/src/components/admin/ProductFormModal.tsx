'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  AdminProductSummary,
  AdminCategory,
  CreateProductPayload,
  AdminProductVariant,
} from '@/types/adminProduct';
import { adminProductService } from '@/services/adminProductService';
import {
  X,
  Plus,
  Trash2,
  AlertCircle,
  Sparkles,
  Layers,
  AlertTriangle,
  Save,
  Image as ImageIcon,
  Upload,
  Star,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import Button from '@/components/ui/Button';
import CategoryFormModal from './CategoryFormModal';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  editingProduct?: AdminProductSummary | null;
  categories: AdminCategory[];
  onCategoryCreated?: (newCategory: AdminCategory) => void;
}

interface ProductPhotoItem {
  id: string;
  url: string;
  file?: File;
  isCatalog: boolean;
}

interface VariantFormItem {
  id?: number;
  size_label: string;
  option1_name?: string;
  option1_value?: string;
  option2_name?: string;
  option2_value?: string;
  width_mm: number;
  height_mm: number;
  weight_gram: number;
  price: number;
  cost_price: number;
  stock: number;
  is_active: boolean;
}

const DEFAULT_VARIANT: VariantFormItem = {
  size_label: '5 x 5 cm',
  option1_name: '', option1_value: '', option2_name: '', option2_value: '',
  width_mm: 50,
  height_mm: 50,
  weight_gram: 2,
  price: 25000,
  cost_price: 15000,
  stock: 100,
  is_active: true,
};

export default function ProductFormModal({
  isOpen,
  onClose,
  onSuccess,
  editingProduct,
  categories,
  onCategoryCreated,
}: ProductFormModalProps) {
  const isEdit = !!editingProduct;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Category State
  const [extraCategories, setExtraCategories] = useState<AdminCategory[]>([]);
  const localCategories = [
    ...categories,
    ...extraCategories.filter((c) => !categories.some((cat) => cat.id === c.id)),
  ];
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Form Fields State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id || 1);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [photoList, setPhotoList] = useState<ProductPhotoItem[]>([]);
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(10);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [variants, setVariants] = useState<VariantFormItem[]>([{ ...DEFAULT_VARIANT }]);
  const [enableCustomDesign, setEnableCustomDesign] = useState<boolean>(true);
  const [enableTemplateDesign, setEnableTemplateDesign] = useState<boolean>(false);
  const [designTemplates, setDesignTemplates] = useState<
    Array<{ id?: number; name: string; image_url: string; is_active: boolean }>
  >([]);

  // Per-field Error Messages (mirip di halaman Login/Register)
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [categoryError, setCategoryError] = useState<string | undefined>(undefined);
  const [variantErrors, setVariantErrors] = useState<
    Record<number, { size_label?: string; price?: string; stock?: string }>
  >({});

  // Global submission state
  const [submitting, setSubmitting] = useState(false);
  const [serverErrorMsg, setServerErrorMsg] = useState<string | null>(null);

  // Snapshot awal untuk mendeteksi perubahan form (isDirty)
  const [initialSnapshot, setInitialSnapshot] = useState<string>('');
  // Dialog konfirmasi pembatalan saat klik Batal / klik area luar
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  // Sync state saat modal dibuka / mode edit
  useEffect(() => {
    let active = true;

    void Promise.resolve().then(() => {
      if (!active) return;

      if (!isOpen) {
        setShowDiscardConfirm(false);
        return;
      }

      let initialData;
      if (editingProduct) {
        const editName = editingProduct.name || '';
        const editCat = editingProduct.category_id || categories[0]?.id || 1;
        const editDesc = editingProduct.description || '';
        const editImg = editingProduct.image_url || '';
        const editThreshold = editingProduct.low_stock_threshold || 10;
        const editActive = editingProduct.is_active;

        const editGallery =
          Array.isArray(editingProduct.gallery_images) && editingProduct.gallery_images.length > 0
            ? editingProduct.gallery_images
            : editImg
            ? [editImg]
            : [];

        const loadedPhotos: ProductPhotoItem[] = editGallery.map((url, idx) => ({
          id: `existing-${idx}-${url}`,
          url,
          isCatalog: url === editImg || idx === 0,
        }));

        if (loadedPhotos.length > 0 && !loadedPhotos.some((p) => p.isCatalog)) {
          loadedPhotos[0].isCatalog = true;
        }

        const editVariants =
          editingProduct.variants && editingProduct.variants.length > 0
            ? editingProduct.variants.map((v: AdminProductVariant) => ({
                id: v.id,
                size_label: v.size_label,
                option1_name: v.option1_name || '', option1_value: v.option1_value || '',
                option2_name: v.option2_name || '', option2_value: v.option2_value || '',
                width_mm: v.width_mm,
                height_mm: v.height_mm,
                weight_gram: v.weight_gram,
                price: Number(v.price),
                cost_price: Number(v.cost_price),
                stock: Number(v.stock),
                is_active: v.is_active,
              }))
            : [{ ...DEFAULT_VARIANT }];

        setName(editName);
        setCategoryId(editCat);
        setDescription(editDesc);
        setImageUrl(editImg);
        setPhotoList(loadedPhotos);
        setLowStockThreshold(editThreshold);
        setIsActive(editActive);
        setVariants(editVariants);
        const existingTemplates = editingProduct.design_templates || [];
        const editAllowCustom = editingProduct.allow_custom_design ?? true;
        const editEnableTemplate = existingTemplates.length > 0;
        const mappedTemplates = existingTemplates.map((t) => ({
          id: t.id,
          name: t.name,
          image_url: t.image_url || '',
          is_active: t.is_active ?? true,
        }));
        setEnableCustomDesign(editAllowCustom);
        setEnableTemplateDesign(editEnableTemplate);
        setDesignTemplates(mappedTemplates);

        initialData = {
          name: editName,
          categoryId: editCat,
          description: editDesc,
          imageUrl: editImg,
          photosCount: loadedPhotos.length,
          lowStockThreshold: editThreshold,
          isActive: editActive,
          variants: editVariants,
          enableCustomDesign: editAllowCustom,
          enableTemplateDesign: editEnableTemplate,
          designTemplates: mappedTemplates,
        };
      } else {
        // Reset form mode tambah baru
        const defaultCat = categories[0]?.id || 1;
        setName('');
        setCategoryId(defaultCat);
        setDescription('');
        setImageUrl('');
        setPhotoList([]);
        setLowStockThreshold(10);
        setIsActive(true);
        setVariants([{ ...DEFAULT_VARIANT }]);
        setEnableCustomDesign(true);
        setEnableTemplateDesign(false);
        setDesignTemplates([]);

        initialData = {
          name: '',
          categoryId: defaultCat,
          description: '',
          imageUrl: '',
          photosCount: 0,
          lowStockThreshold: 10,
          isActive: true,
          variants: [{ ...DEFAULT_VARIANT }],
          enableCustomDesign: true,
          enableTemplateDesign: false,
          designTemplates: [],
        };
      }

      setInitialSnapshot(JSON.stringify(initialData));
      setNameError(undefined);
      setCategoryError(undefined);
      setVariantErrors({});
      setServerErrorMsg(null);
      setShowDiscardConfirm(false);
    });

    return () => {
      active = false;
    };
  }, [editingProduct, categories, isOpen]);

  // Cek apakah form mengalami perubahan
  const isFormDirty = useCallback(() => {
    if (!initialSnapshot) return false;
    const currentData = {
      name,
      categoryId,
      description,
      imageUrl,
      photosCount: photoList.length,
      lowStockThreshold,
      isActive,
      variants,
      enableCustomDesign,
      enableTemplateDesign,
      designTemplates,
    };
    return JSON.stringify(currentData) !== initialSnapshot;
  }, [name, categoryId, description, imageUrl, photoList.length, lowStockThreshold, isActive, variants, enableCustomDesign, enableTemplateDesign, designTemplates, initialSnapshot]);

  // Handle kategori baru dibuat
  const handleCategoryCreated = (newCat: AdminCategory) => {
    setExtraCategories((prev) => {
      if (prev.some((c) => c.id === newCat.id)) return prev;
      return [...prev, newCat];
    });
    setCategoryId(newCat.id);
    setCategoryError(undefined);
    if (onCategoryCreated) {
      onCategoryCreated(newCat);
    }
  };

  // Handle multiple file upload (up to 20 photos)
  const handleMultiFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 20 - photoList.length;
    if (remainingSlots <= 0) {
      alert('Maksimal foto produk adalah 20 foto!');
      return;
    }

    const acceptedFiles = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      alert(`Hanya ${remainingSlots} foto yang dapat ditambahkan karena batas maksimal 20 foto.`);
    }

    const newPhotoItems: ProductPhotoItem[] = acceptedFiles.map((file, idx) => ({
      id: `new-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 7)}`,
      url: URL.createObjectURL(file),
      file,
      isCatalog: photoList.length === 0 && idx === 0,
    }));

    setPhotoList((prev) => {
      const combined = [...prev, ...newPhotoItems];
      if (!combined.some((p) => p.isCatalog) && combined.length > 0) {
        combined[0].isCatalog = true;
      }
      return combined;
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSetCatalogPhoto = (id: string) => {
    setPhotoList((prev) =>
      prev.map((p) => ({
        ...p,
        isCatalog: p.id === id,
      }))
    );
  };

  const handleRemovePhoto = (id: string) => {
    setPhotoList((prev) => {
      const target = prev.find((p) => p.id === id);
      const remaining = prev.filter((p) => p.id !== id);
      if (target?.isCatalog && remaining.length > 0) {
        remaining[0].isCatalog = true;
      }
      return remaining;
    });
  };

  const handleMovePhoto = (index: number, direction: 'left' | 'right') => {
    setPhotoList((prev) => {
      const targetIndex = direction === 'left' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  // Handle klik Batal, X, atau klik area luar
  const handleAttemptClose = () => {
    if (submitting) return;

    if (isFormDirty()) {
      setShowDiscardConfirm(true);
    } else {
      onClose();
    }
  };

  const handleConfirmDiscard = () => {
    setShowDiscardConfirm(false);
    onClose();
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        size_label: `SKU #${prev.length + 1}`,
        option1_name: '', option1_value: '', option2_name: '', option2_value: '',
        width_mm: 50,
        height_mm: 50,
        weight_gram: 2,
        price: 30000,
        cost_price: 18000,
        stock: 50,
        is_active: true,
      },
    ]);
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) {
      alert('Produk wajib memiliki minimal satu opsi produk.');
      return;
    }
    setVariants((prev) => prev.filter((_, i) => i !== index));
    setVariantErrors((prev) => {
      const copy = { ...prev };
      delete copy[index];
      return copy;
    });
  };

  const handleVariantChange = (index: number, field: keyof VariantFormItem, value: unknown) => {
    setVariants((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });

    // Clear error field yang diedit
    if (variantErrors[index]) {
      setVariantErrors((prev) => ({
        ...prev,
        [index]: { ...prev[index], [field]: undefined },
      }));
    }
  };

  // Validasi manual sisi klien tanpa HTML native tooltip
  const validateForm = () => {
    let isValid = true;
    setNameError(undefined);
    setCategoryError(undefined);
    const errors: Record<number, { size_label?: string; price?: string; stock?: string }> = {};

    if (!name.trim()) {
      setNameError('Nama produk stiker wajib diisi.');
      isValid = false;
    } else if (name.trim().length > 150) {
      setNameError('Nama produk maksimal 150 karakter.');
      isValid = false;
    }

    if (!categoryId) {
      setCategoryError('Kategori produk wajib dipilih.');
      isValid = false;
    }

    if (variants.length === 0) {
      setServerErrorMsg('Produk wajib memiliki minimal satu opsi produk.');
      isValid = false;
    }

    if (!enableCustomDesign && !enableTemplateDesign) {
      setServerErrorMsg('Aktifkan minimal satu mode desain (Desain Custom atau Desain Template).');
      isValid = false;
    }

    if (enableTemplateDesign && !designTemplates.some((t) => t.name.trim() !== '')) {
      setServerErrorMsg('Tambahkan minimal satu kode desain template jika mode Desain Template diaktifkan.');
      isValid = false;
    }

    variants.forEach((v, idx) => {
      const vErr: { size_label?: string; price?: string; stock?: string } = {};

      if (!v.size_label.trim()) {
        vErr.size_label = 'Label ukuran wajib diisi (misal: 5 x 5 cm).';
        isValid = false;
      }

      if (v.price === undefined || v.price === null || isNaN(v.price) || v.price <= 0) {
        vErr.price = 'Harga jual wajib diisi dan harus lebih dari 0.';
        isValid = false;
      }

      if (v.stock === undefined || v.stock === null || isNaN(v.stock) || v.stock < 0) {
        vErr.stock = 'Stok tidak boleh negatif.';
        isValid = false;
      }

      if (Object.keys(vErr).length > 0) {
        errors[idx] = vErr;
      }
    });

    setVariantErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerErrorMsg(null);

    if (!validateForm()) return;
    setSubmitting(true);

    const catalogPhoto = photoList.find((p) => p.isCatalog) ?? photoList[0];
    const existingGalleryUrls = photoList.filter((p) => !p.file).map((p) => p.url);

    const payload: CreateProductPayload = {
      category_id: Number(categoryId),
      name: name.trim(),
      description: description.trim() || undefined,
      image_url: catalogPhoto && !catalogPhoto.file ? catalogPhoto.url : undefined,
      gallery_images: existingGalleryUrls.length > 0 ? existingGalleryUrls : undefined,
      low_stock_threshold: Number(lowStockThreshold),
      is_active: isActive,
      allow_custom_design: enableCustomDesign,
      variants: variants.map((v) => ({
        ...(isEdit && v.id ? { id: v.id } : {}),
        size_label: v.size_label.trim(),
        option1_name: v.option1_name?.trim() || null,
        option1_value: v.option1_value?.trim() || null,
        option2_name: v.option2_name?.trim() || null,
        option2_value: v.option2_value?.trim() || null,
        width_mm: Number(v.width_mm),
        height_mm: Number(v.height_mm),
        weight_gram: Number(v.weight_gram),
        price: Number(v.price),
        cost_price: Number(v.cost_price),
        stock: Number(v.stock),
        is_active: v.is_active,
      })),
      design_templates: enableTemplateDesign
        ? designTemplates
            .filter((t) => t.name.trim() !== '')
            .map((t) => ({
              ...(isEdit && t.id ? { id: t.id } : {}),
              name: t.name.trim(),
              image_url: t.image_url.trim() || (catalogPhoto && !catalogPhoto.file ? catalogPhoto.url : ''),
              is_active: t.is_active,
            }))
        : [],
    };

    try {
      let productId: number;
      if (isEdit && editingProduct) {
        const res = await adminProductService.updateProduct(editingProduct.id, payload);
        if (!res.success || !res.data) {
          setServerErrorMsg(res.error || 'Gagal memperbarui produk.');
          return;
        }
        productId = res.data.id;
      } else {
        const res = await adminProductService.createProduct(payload);
        if (!res.success || !res.data) {
          setServerErrorMsg(res.error || 'Gagal menambahkan produk baru.');
          return;
        }
        productId = res.data.id;
      }

      // Upload foto-foto baru (file lokal)
      const newPhotoFiles = photoList.filter((p) => p.file).map((p) => p.file!);
      if (newPhotoFiles.length > 0) {
        const galleryRes = await adminProductService.uploadGalleryImages(productId, newPhotoFiles);
        if (!galleryRes.success) {
          onSuccess(`Produk tersimpan, tetapi ${newPhotoFiles.length} foto gagal diunggah.`);
          onClose();
          return;
        }
      }

      // Set foto katalog jika berupa URL yang sudah ada (bukan file baru)
      if (catalogPhoto && !catalogPhoto.file && catalogPhoto.url) {
        await adminProductService.setCatalogImage(productId, catalogPhoto.url);
      }

      onSuccess(
        isEdit
          ? `Produk "${payload.name}" berhasil diperbarui!`
          : `Produk baru "${payload.name}" berhasil ditambahkan ke katalog!`
      );
      onClose();
    } catch {
      setServerErrorMsg('Terjadi kesalahan saat memproses data produk.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        // Klik area luar modal memicu cek perubahan form
        if (e.target === e.currentTarget) {
          handleAttemptClose();
        }
      }}
    >
      <div className="relative my-2 sm:my-6 flex max-h-[96dvh] sm:max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">
                {isEdit ? 'Edit produk' : 'Tambah produk'}
              </h3>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Atur detail, foto, opsi, harga, dan stok.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAttemptClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#1677FF]"
            title="Tutup formulir"
            aria-label="Tutup"
          >
            <X className="w-5 h-5 stroke-[2.2]" />
          </button>
        </div>

        {/* Form Body Scrollable - noValidate MEMATIKAN tooltip default browser */}
        <form
          id="product-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5"
        >
          {serverErrorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverErrorMsg}</span>
            </div>
          )}

          {/* Section 1: Galeri Foto Produk (maks. 20 foto) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                Galeri Foto Produk
                <span className="ml-1 text-[#64748B] font-normal normal-case">
                  ({photoList.length}/20 foto)
                </span>
              </h4>
              {photoList.length < 20 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF4FF] text-[#1677FF] text-xs font-bold hover:bg-[#C5E8FF] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Tambah Foto
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={handleMultiFileUpload}
              className="hidden"
            />

            {photoList.length === 0 ? (
              <div
                className="p-8 rounded-2xl bg-[#F8FAFC] border-2 border-dashed border-[#CBD5E1] text-center cursor-pointer hover:border-[#1677FF] hover:bg-[#EAF4FF]/30 transition-all"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImageIcon className="w-10 h-10 mx-auto text-[#94A3B8] mb-2" />
                <p className="text-xs font-bold text-[#64748B]">Klik atau seret foto di sini</p>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  JPG, PNG, WebP — Maks. 5MB/foto, hingga 20 foto
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                {photoList.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className="relative group aspect-square rounded-xl overflow-hidden border-2 bg-[#F8FAFC] transition-all"
                    style={{ borderColor: photo.isCatalog ? '#1677FF' : '#E2E8F0' }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={`Foto produk ${idx + 1}`}
                      className="w-full h-full object-contain p-1"
                    />

                    {/* Catalog Badge */}
                    {photo.isCatalog && (
                      <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-[#1677FF] text-white text-[9px] font-bold flex items-center gap-0.5 shadow-xs">
                        <Star className="w-2.5 h-2.5 fill-white" /> Katalog
                      </div>
                    )}

                    {/* Hover Controls */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1">
                      {!photo.isCatalog && (
                        <button
                          type="button"
                          onClick={() => handleSetCatalogPhoto(photo.id)}
                          className="w-full flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-[#1677FF] text-white text-[10px] font-bold cursor-pointer hover:bg-blue-600 transition-colors"
                        >
                          <Star className="w-3 h-3 fill-white" /> Set Katalog
                        </button>
                      )}
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMovePhoto(idx, 'left')}
                          className="p-1.5 rounded-lg bg-white/90 text-[#0F172A] disabled:opacity-30 cursor-pointer hover:bg-white"
                          title="Geser ke kiri"
                        >
                          <ChevronLeft className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === photoList.length - 1}
                          onClick={() => handleMovePhoto(idx, 'right')}
                          className="p-1.5 rounded-lg bg-white/90 text-[#0F172A] disabled:opacity-30 cursor-pointer hover:bg-white"
                          title="Geser ke kanan"
                        >
                          <ChevronRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(photo.id)}
                          className="p-1.5 rounded-lg bg-red-500 text-white cursor-pointer hover:bg-red-600"
                          title="Hapus foto"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {photoList.length < 20 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-[#CBD5E1] hover:border-[#1677FF] hover:bg-[#EAF4FF]/30 flex flex-col items-center justify-center gap-1 text-[#94A3B8] hover:text-[#1677FF] transition-all cursor-pointer"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-[9px] font-bold">Tambah</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Informasi Dasar Produk */}
          <div className="space-y-4 pt-2 border-t border-[#F1F5F9]">
            <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Informasi Dasar Produk
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Nama Produk */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-[#0F172A]">
                  Nama Produk Stiker <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError(undefined);
                  }}
                  placeholder="Contoh: Stiker Die Cut Astronaut Waterproof"
                  className={`w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border transition-all placeholder:text-[#94A3B8] focus:outline-hidden focus:ring-2 ${
                    nameError
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/20'
                      : 'border-[#CBD5E1] focus:border-[#1677FF] focus:ring-[#1677FF]/20 text-[#0F172A]'
                  }`}
                />
                {/* Pesan Error Kustom (Mirip di Login) */}
                {nameError && (
                  <p className="text-xs text-red-500 mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{nameError}</span>
                  </p>
                )}
              </div>

              {/* Kategori */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#0F172A]">
                  Kategori Produk <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    value={categoryId}
                    onChange={(e) => {
                      setCategoryId(Number(e.target.value));
                      if (categoryError) setCategoryError(undefined);
                    }}
                    className={`flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-xl border transition-all bg-white cursor-pointer font-medium focus:outline-hidden focus:ring-2 ${
                      categoryError
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : 'border-[#CBD5E1] focus:border-[#1677FF] focus:ring-[#1677FF]/20 text-[#0F172A]'
                    }`}
                  >
                    {localCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsCategoryModalOpen(true)}
                    className="px-3.5 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#EAF4FF] text-[#1677FF] hover:bg-[#C5E8FF] transition-colors cursor-pointer flex items-center justify-center shrink-0"
                    title="Tambah kategori baru"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {categoryError && (
                  <p className="text-xs text-red-500 mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{categoryError}</span>
                  </p>
                )}
              </div>

              {/* Ambang Batas Stok Menipis */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#0F172A]">
                  Ambang Peringatan Stok Rendah
                </label>
                <input
                  type="number"
                  min={0}
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                  className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:border-[#1677FF] focus:outline-hidden text-[#0F172A]"
                />
                <span className="text-[10px] text-[#64748B]">
                  Peringatan otomatis muncul saat total stok varian mencapai angka ini.
                </span>
              </div>

              {/* Deskripsi */}
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-bold text-[#0F172A]">Deskripsi Produk</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan karakteristik bahan stiker, ketahanan air, laminasi glossy/doff, atau panduan cetak..."
                  className="w-full px-4 py-2 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:border-[#1677FF] focus:outline-hidden text-[#0F172A] placeholder:text-[#94A3B8]"
                />
              </div>

              {/* Status Publikasi */}
              <div className="sm:col-span-2 flex items-center justify-between p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">Status Publikasi di Toko</p>
                  <p className="text-[11px] text-[#64748B]">
                    Jika aktif, produk langsung tampil dan dapat dipesan oleh pelanggan di beranda.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[#CBD5E1] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1677FF]" />
                </label>
              </div>

            </div>
          </div>

          {/* Section 3: Opsi Produk, Harga & Stok */}
          <div className="space-y-3 pt-4 border-t border-[#F1F5F9]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Opsi Produk &amp; Stok
                </h4>
                <p className="text-[11px] text-[#64748B]">
                  Nama opsi bebas: ukuran, bahan, warna, finishing, atau kombinasi. Harga dan stok diatur per opsi.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] px-3 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah opsi</span>
              </button>
            </div>

            {/* List Varian Cards */}
            <div className="space-y-3">
              {variants.map((v, idx) => {
                const margin = v.price - v.cost_price;
                const isProfitable = margin >= 0;
                const vErr = variantErrors[idx] || {};

                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3 relative transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0F172A] flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-white border border-[#CBD5E1] text-[10px] font-black flex items-center justify-center text-[#1677FF]">
                          {idx + 1}
                        </span>
                        <span>SKU {idx + 1}</span>
                      </span>

                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(idx)}
                          className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 p-1 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus varian ini"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="col-span-2 space-y-1"><label className="text-[11px] font-bold text-[#64748B]">Opsi 1 · nama</label><input value={v.option1_name || ''} onChange={(e) => handleVariantChange(idx, 'option1_name', e.target.value)} placeholder="Contoh: Ukuran" className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs" /></div>
                      <div className="col-span-2 space-y-1"><label className="text-[11px] font-bold text-[#64748B]">Opsi 1 · nilai</label><input value={v.option1_value || ''} onChange={(e) => handleVariantChange(idx, 'option1_value', e.target.value)} placeholder="Contoh: A4" className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs" /></div>
                      <div className="col-span-2 space-y-1"><label className="text-[11px] font-bold text-[#64748B]">Opsi 2 · nama (opsional)</label><input value={v.option2_name || ''} onChange={(e) => handleVariantChange(idx, 'option2_name', e.target.value)} placeholder="Contoh: Laminasi" className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs" /></div>
                      <div className="col-span-2 space-y-1"><label className="text-[11px] font-bold text-[#64748B]">Opsi 2 · nilai</label><input value={v.option2_value || ''} onChange={(e) => handleVariantChange(idx, 'option2_value', e.target.value)} placeholder="Contoh: Glossy" className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs" /></div>
                      
                      {/* Label Ukuran */}
                      <div className="col-span-2 space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Label varian internal <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={v.size_label}
                          onChange={(e) => handleVariantChange(idx, 'size_label', e.target.value)}
                          placeholder="Contoh: 5 × 5 cm · Laminasi glossy"
                          className={`w-full px-3 py-1.5 text-xs rounded-lg border bg-white text-[#0F172A] focus:outline-hidden ${
                            vErr.size_label
                              ? 'border-red-400 bg-red-50/20'
                              : 'border-[#CBD5E1] focus:border-[#1677FF]'
                          }`}
                        />
                        {vErr.size_label && (
                          <p className="text-[11px] text-red-500 font-medium">
                            {vErr.size_label}
                          </p>
                        )}
                      </div>

                      {/* Dimensi mm (Lebar x Tinggi) */}
                      <div className="col-span-2 sm:col-span-1 space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Dimensi (P x L mm)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={1}
                            value={v.width_mm}
                            onChange={(e) => handleVariantChange(idx, 'width_mm', Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs rounded-lg border border-[#CBD5E1] bg-white text-center text-[#0F172A]"
                            title="Lebar dalam mm"
                          />
                          <span className="text-[10px] text-[#94A3B8]">x</span>
                          <input
                            type="number"
                            min={1}
                            value={v.height_mm}
                            onChange={(e) => handleVariantChange(idx, 'height_mm', Number(e.target.value))}
                            className="w-full px-2 py-1.5 text-xs rounded-lg border border-[#CBD5E1] bg-white text-center text-[#0F172A]"
                            title="Tinggi dalam mm"
                          />
                        </div>
                      </div>

                      {/* Jumlah Stok */}
                      <div className="col-span-1 space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Jumlah Stok <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={v.stock}
                          onChange={(e) => handleVariantChange(idx, 'stock', Number(e.target.value))}
                          className={`w-full px-3 py-1.5 text-xs rounded-lg border bg-white font-bold text-[#0F172A] focus:outline-hidden ${
                            vErr.stock
                              ? 'border-red-400 bg-red-50/20'
                              : 'border-[#CBD5E1] focus:border-[#1677FF]'
                          }`}
                        />
                        {vErr.stock && (
                          <p className="text-[11px] text-red-500 font-medium">
                            {vErr.stock}
                          </p>
                        )}
                      </div>

                      {/* Harga Jual */}
                      <div className="col-span-1 space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Harga Jual (Rp) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={v.price}
                          onChange={(e) => handleVariantChange(idx, 'price', Number(e.target.value))}
                          className={`w-full px-3 py-1.5 text-xs rounded-lg border bg-white font-bold text-[#1677FF] focus:outline-hidden ${
                            vErr.price
                              ? 'border-red-400 bg-red-50/20'
                              : 'border-[#CBD5E1] focus:border-[#1677FF]'
                          }`}
                        />
                        {vErr.price && (
                          <p className="text-[11px] text-red-500 font-medium">
                            {vErr.price}
                          </p>
                        )}
                      </div>

                      {/* Harga Modal / Pokok */}
                      <div className="col-span-2 sm:col-span-1 space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Harga Modal (Rp)
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={v.cost_price}
                          onChange={(e) => handleVariantChange(idx, 'cost_price', Number(e.target.value))}
                          className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#CBD5E1] focus:border-[#1677FF] bg-white text-[#64748B]"
                        />
                      </div>

                      {/* Kalkulasi Margin Keuntungan */}
                      <div className="col-span-2 sm:col-span-4 flex items-center justify-between px-3.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs">
                        <span className="text-[#64748B] font-medium">Margin Untung:</span>
                        <span
                          className={`font-black ${
                            isProfitable ? 'text-emerald-600' : 'text-red-500'
                          }`}
                        >
                          Rp {margin.toLocaleString('id-ID')}
                        </span>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 4: Mode Desain (Custom & Template) */}
          <div className="space-y-3 pt-4 border-t border-[#F1F5F9]">
            <div>
              <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Mode Desain Pelanggan
              </h4>
              <p className="text-[11px] text-[#64748B]">
                Aktifkan opsi desain yang tersedia untuk pelanggan (unggah desain sendiri atau pilih kode template).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer">
                <div className="pr-2">
                  <p className="text-xs font-bold text-[#0F172A]">Desain Custom</p>
                  <p className="text-[10px] text-[#64748B]">Pembeli unggah file desain sendiri</p>
                </div>
                <input
                  type="checkbox"
                  checked={enableCustomDesign}
                  onChange={(e) => setEnableCustomDesign(e.target.checked)}
                  className="h-4 w-4 accent-[#1677FF] cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer">
                <div className="pr-2">
                  <p className="text-xs font-bold text-[#0F172A]">Desain Template</p>
                  <p className="text-[10px] text-[#64748B]">Pembeli pilih kode/template toko</p>
                </div>
                <input
                  type="checkbox"
                  checked={enableTemplateDesign}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setEnableTemplateDesign(checked);
                    if (checked && designTemplates.length === 0) {
                      setDesignTemplates([{ name: '', image_url: '', is_active: true }]);
                    }
                  }}
                  className="h-4 w-4 accent-[#1677FF] cursor-pointer"
                />
              </label>
            </div>

            {enableTemplateDesign && (
              <div className="space-y-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#0F172A]">
                    Daftar Kode / Template Desain ({designTemplates.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDesignTemplates((prev) => [
                        ...prev,
                        { name: '', image_url: '', is_active: true },
                      ])
                    }
                    className="inline-flex min-h-8 items-center justify-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold text-[#1677FF] hover:bg-[#EAF4FF] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Kode Desain</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {designTemplates.map((tpl, tIdx) => (
                    <div
                      key={tIdx}
                      className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-2.5 sm:space-y-0 sm:grid sm:grid-cols-[1.1fr_1.3fr_auto] sm:gap-2.5 sm:items-end"
                    >
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Kode Desain #{tIdx + 1} <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={tpl.name}
                          onChange={(e) =>
                            setDesignTemplates((prev) =>
                              prev.map((item, i) => (i === tIdx ? { ...item, name: e.target.value } : item))
                            )
                          }
                          placeholder="Contoh: TPL-001 / Tema Pastel"
                          className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs font-medium text-[#0F172A] focus:border-[#1677FF] focus:outline-hidden"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          URL Preview (opsional)
                        </label>
                        <input
                          type="text"
                          value={tpl.image_url}
                          onChange={(e) =>
                            setDesignTemplates((prev) =>
                              prev.map((item, i) => (i === tIdx ? { ...item, image_url: e.target.value } : item))
                            )
                          }
                          placeholder="https://... (kosongkan jika hanya kode)"
                          className="w-full rounded-lg border border-[#CBD5E1] px-2.5 py-2 text-xs text-[#0F172A] focus:border-[#1677FF] focus:outline-hidden"
                        />
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-2 pt-1 sm:pt-0 sm:pb-1">
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tpl.is_active}
                            onChange={(e) =>
                              setDesignTemplates((prev) =>
                                prev.map((item, i) => (i === tIdx ? { ...item, is_active: e.target.checked } : item))
                              )
                            }
                            className="h-4 w-4 accent-[#1677FF]"
                          />
                          <span>Aktif</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDesignTemplates((prev) => prev.filter((_, i) => i !== tIdx))
                          }
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Hapus kode desain"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span className="sm:hidden">Hapus</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </form>

        {/* Modal Footer Actions */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-t border-[#E2E8F0] bg-white flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-2.5 sm:gap-3 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="md"
            pill
            onClick={handleAttemptClose}
            disabled={submitting}
            className="w-full sm:w-auto justify-center"
          >
            Batal
          </Button>

          {/* Tombol Simpan / Tambah Produk Form Submit */}
          <Button
            type="submit"
            form="product-form"
            variant="primary"
            size="md"
            pill
            isLoading={submitting}
            leftIcon={isEdit ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            className="w-full sm:w-auto justify-center shadow-[0_6px_20px_rgba(22,119,255,0.35)] px-6 whitespace-nowrap font-bold"
          >
            {submitting ? 'Menyimpan Data...' : isEdit ? 'Simpan Perubahan' : 'Tambahkan Produk'}
          </Button>
        </div>

      </div>

      {/* DIALOG KONFIRMASI PEMBATALAN PERUBAHAN FORMULIR */}
      {showDiscardConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-[#E2E8F0] shadow-2xl space-y-4 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <div className="space-y-1.5">
              <h4 className="font-extrabold text-base text-[#0F172A]">
                Buang Perubahan Formulir?
              </h4>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Anda telah mengisi atau mengubah data produk ini. Jika membatalkan sekarang, data yang belum disimpan akan hilang.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2.5 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                pill
                onClick={() => setShowDiscardConfirm(false)}
                className="flex-1 font-bold whitespace-nowrap"
              >
                Lanjut Mengisi
              </Button>

              <Button
                type="button"
                variant="danger"
                size="sm"
                pill
                onClick={handleConfirmDiscard}
                className="flex-1 font-bold whitespace-nowrap"
              >
                Buang Perubahan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah Kategori Baru */}
      <CategoryFormModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSuccess={handleCategoryCreated}
      />

    </div>
  );
}
