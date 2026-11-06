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
  RefreshCw,
} from 'lucide-react';
import Button from '@/components/ui/Button';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  editingProduct?: AdminProductSummary | null;
  categories: AdminCategory[];
}

interface VariantFormItem {
  id?: number;
  size_label: string;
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
  width_mm: 50,
  height_mm: 50,
  weight_gram: 2,
  price: 25000,
  cost_price: 15000,
  stock: 100,
  is_active: true,
};

const PRESET_IMAGES = [
  { label: 'Stiker Astronaut (Die Cut)', url: '/images/products/astronaut.webp' },
  { label: 'Logo Custom Masga', url: '/images/products/logo-custom.webp' },
  { label: 'Vinyl Good Vibes (Waterproof)', url: '/images/products/vinyl-premium.webp' },
  { label: 'Label Kemasan Kraft', url: '/images/products/kraft.webp' },
];

export default function ProductFormModal({
  isOpen,
  onClose,
  onSuccess,
  editingProduct,
  categories,
}: ProductFormModalProps) {
  const isEdit = !!editingProduct;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/products/vinyl-premium.webp');
  const [lowStockThreshold, setLowStockThreshold] = useState<number>(10);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [variants, setVariants] = useState<VariantFormItem[]>([{ ...DEFAULT_VARIANT }]);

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
    if (!isOpen) {
      setShowDiscardConfirm(false);
      return;
    }

    let initialData;
    if (editingProduct) {
      const editName = editingProduct.name || '';
      const editCat = editingProduct.category_id || categories[0]?.id || 1;
      const editDesc = editingProduct.description || '';
      const editImg = editingProduct.image_url || '/images/products/vinyl-premium.webp';
      const editThreshold = editingProduct.low_stock_threshold || 10;
      const editActive = editingProduct.is_active;

      const editVariants =
        editingProduct.variants && editingProduct.variants.length > 0
          ? editingProduct.variants.map((v: AdminProductVariant) => ({
              id: v.id,
              size_label: v.size_label,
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
      setLowStockThreshold(editThreshold);
      setIsActive(editActive);
      setVariants(editVariants);

      initialData = {
        name: editName,
        categoryId: editCat,
        description: editDesc,
        imageUrl: editImg,
        lowStockThreshold: editThreshold,
        isActive: editActive,
        variants: editVariants,
      };
    } else {
      // Reset form mode tambah baru
      const defaultCat = categories[0]?.id || 1;
      setName('');
      setCategoryId(defaultCat);
      setDescription('');
      setImageUrl('/images/products/vinyl-premium.webp');
      setLowStockThreshold(10);
      setIsActive(true);
      setVariants([{ ...DEFAULT_VARIANT }]);

      initialData = {
        name: '',
        categoryId: defaultCat,
        description: '',
        imageUrl: '/images/products/vinyl-premium.webp',
        lowStockThreshold: 10,
        isActive: true,
        variants: [{ ...DEFAULT_VARIANT }],
      };
    }

    setInitialSnapshot(JSON.stringify(initialData));
    setNameError(undefined);
    setCategoryError(undefined);
    setVariantErrors({});
    setServerErrorMsg(null);
    setShowDiscardConfirm(false);
  }, [editingProduct, categories, isOpen]);

  // Cek apakah form mengalami perubahan
  const isFormDirty = useCallback(() => {
    if (!initialSnapshot) return false;
    const currentData = {
      name,
      categoryId,
      description,
      imageUrl,
      lowStockThreshold,
      isActive,
      variants,
    };
    return JSON.stringify(currentData) !== initialSnapshot;
  }, [name, categoryId, description, imageUrl, lowStockThreshold, isActive, variants, initialSnapshot]);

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

  // Upload Gambar dari file lokal
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi ukuran & tipe file
    if (!file.type.startsWith('image/')) {
      alert('File yang diunggah harus berformat gambar (JPG, PNG, atau WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file gambar maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const result = uploadEvent.target?.result as string;
      if (result) {
        setImageUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        size_label: `Varian Ukuran #${prev.length + 1}`,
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
      alert('Produk wajib memiliki minimal satu varian ukuran!');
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
      setServerErrorMsg('Produk wajib memiliki minimal satu varian ukuran.');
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

    // Jalankan validasi kustom (tanpa HTML tooltip)
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    const payload: CreateProductPayload = {
      category_id: Number(categoryId),
      name: name.trim(),
      description: description.trim() || undefined,
      image_url: imageUrl,
      low_stock_threshold: Number(lowStockThreshold),
      is_active: isActive,
      variants: variants.map((v) => ({
        size_label: v.size_label.trim(),
        width_mm: Number(v.width_mm),
        height_mm: Number(v.height_mm),
        weight_gram: Number(v.weight_gram),
        price: Number(v.price),
        cost_price: Number(v.cost_price),
        stock: Number(v.stock),
        is_active: v.is_active,
      })),
    };

    try {
      if (isEdit && editingProduct) {
        const res = await adminProductService.updateProduct(editingProduct.id, payload);
        if (res.success) {
          onSuccess(`Produk "${payload.name}" berhasil diperbarui!`);
          onClose();
        } else {
          setServerErrorMsg(res.error || 'Gagal memperbarui produk.');
        }
      } else {
        const res = await adminProductService.createProduct(payload);
        if (res.success) {
          onSuccess(`Produk baru "${payload.name}" berhasil ditambahkan ke katalog!`);
          onClose();
        } else {
          setServerErrorMsg(res.error || 'Gagal menambahkan produk baru.');
        }
      }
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
      <div className="relative w-full max-w-3xl my-6 bg-white rounded-3xl shadow-2xl border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Modal */}
        <div className="px-6 py-4 sm:py-5 border-b border-[#E2E8F0] flex items-center justify-between bg-gradient-to-r from-white to-[#F8FAFC]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center border border-[#C5E8FF] shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                {isEdit ? 'Ubah Informasi Produk' : 'Tambah Produk Stiker Baru'}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#64748B]">
                Kelola nama, kategori, foto produk, harga varian, dan stok bahan cetak
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAttemptClose}
            className="w-9 h-9 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] rounded-xl hover:bg-[#F1F5F9] active:scale-95 transition-all cursor-pointer"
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
          className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1"
        >
          {serverErrorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{serverErrorMsg}</span>
            </div>
          )}

          {/* Section 1: Gambar Produk Stiker (Ketentuan Scrum) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              Foto &amp; Gambar Produk Stiker
            </h4>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row items-center gap-4">
              {/* Preview Box */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white border border-[#CBD5E1] shadow-xs flex items-center justify-center overflow-hidden shrink-0 relative group">
                {imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={imageUrl}
                    alt="Preview Stiker"
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="text-center p-2 text-[#94A3B8]">
                    <ImageIcon className="w-8 h-8 mx-auto opacity-50" />
                    <span className="text-[10px] block mt-1">Belum Ada Foto</span>
                  </div>
                )}
              </div>

              {/* Upload & Preset Options */}
              <div className="space-y-2 flex-1 w-full text-center sm:text-left">
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">Unggah File Gambar Baru</p>
                  <p className="text-[11px] text-[#64748B]">
                    Format JPG, PNG, atau WebP (Maksimal 5 MB). Menampilkan preview stiker secara instan.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 justify-center sm:justify-start">
                  {/* Hidden Native File Input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  {/* Tombol Pilih File */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#CBD5E1] hover:border-[#1677FF] hover:bg-[#EAF4FF] text-[#0F172A] hover:text-[#1677FF] text-xs font-bold shadow-2xs transition-all cursor-pointer active:scale-95"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Pilih Gambar dari Komputer</span>
                  </button>
                </div>

                {/* Preset Cepat */}
                <div className="pt-2">
                  <span className="text-[10px] text-[#94A3B8] font-semibold uppercase tracking-wider block mb-1">
                    Atau gunakan template stiker Masga:
                  </span>
                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                    {PRESET_IMAGES.map((preset, pIdx) => (
                      <button
                        key={pIdx}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`text-[10px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                          imageUrl === preset.url
                            ? 'bg-[#1677FF] text-white border-[#1677FF] font-bold shadow-2xs'
                            : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#9ED9FF]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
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
                <select
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(Number(e.target.value));
                    if (categoryError) setCategoryError(undefined);
                  }}
                  className={`w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border transition-all bg-white cursor-pointer font-medium focus:outline-hidden focus:ring-2 ${
                    categoryError
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                      : 'border-[#CBD5E1] focus:border-[#1677FF] focus:ring-[#1677FF]/20 text-[#0F172A]'
                  }`}
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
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

          {/* Section 3: Varian Ukuran, Harga & Stok */}
          <div className="space-y-3 pt-4 border-t border-[#F1F5F9]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold text-[#1677FF] uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Pilihan Varian Ukuran &amp; Stok
                </h4>
                <p className="text-[11px] text-[#64748B]">
                  Minimal 1 varian. Tentukan harga jual, harga modal, dan kuantitas stok bahan cetak.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-[#EAF4FF] text-[#1677FF] hover:bg-[#C5E8FF] active:scale-95 text-xs font-bold transition-all cursor-pointer border border-[#C5E8FF]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Varian Ukuran</span>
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
                        <span>Varian {idx + 1}</span>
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
                      
                      {/* Label Ukuran */}
                      <div className="col-span-2 space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Label Ukuran <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={v.size_label}
                          onChange={(e) => handleVariantChange(idx, 'size_label', e.target.value)}
                          placeholder="Contoh: 5 x 5 cm / A6"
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
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-[#64748B]">
                          Dimensi (P x L mm)
                        </label>
                        <div className="flex items-center gap-1">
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
                      <div className="space-y-1">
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
                      <div className="space-y-1">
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
                      <div className="space-y-1">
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
                      <div className="col-span-2 flex items-center justify-between px-3.5 py-1.5 rounded-lg bg-white border border-[#E2E8F0] text-xs">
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

        </form>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 border-t border-[#E2E8F0] bg-white flex items-center justify-end gap-3 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="md"
            pill
            onClick={handleAttemptClose}
            disabled={submitting}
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
            className="shadow-[0_6px_20px_rgba(22,119,255,0.35)] px-6 whitespace-nowrap font-bold"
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

    </div>
  );
}
