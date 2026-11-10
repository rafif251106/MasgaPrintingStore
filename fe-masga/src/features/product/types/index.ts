import { ProductCategory } from '@/types/product';

/**
 * Tipe Varian Produk (Ukuran & Dimensi Fisik)
 * Sesuai dengan skema database backend `product_variants`
 */
export interface ProductVariant {
  id: number;
  size_label: string;      // Contoh: '3 x 3 cm', '4 x 4 cm', '5 x 5 cm', 'A3+ Sheet'
  width_mm: number;        // Lebar dalam milimeter
  height_mm: number;       // Tinggi dalam milimeter
  weight_gram: number;     // Berat untuk kalkulasi ongkir otomatis
  price: number;           // Harga dasar per unit/paket untuk ukuran ini
  cost_price?: number;     // Harga modal (internal)
  stock: number;           // Jumlah stok tersedia saat ini
  is_active: boolean;      // Status ketersediaan varian
}

/**
 * Pilihan Material / Finishing Cetak
 * Memberikan nilai tambah kustomisasi bagi pelanggan UMKM
 */
export interface MaterialOption {
  id: string;
  name: string;
  description: string;
  extraPrice: number;      // Biaya tambahan per item (0 jika sudah termasuk)
  badge?: string;          // Contoh: 'Terlaris', 'Premium', 'Waterproof'
}

/**
 * Jenis Desain yang didukung:
 * - 'custom': Pembeli mengunggah file desain sendiri (JPG, PNG, PDF)
 * - 'template': Pembeli memilih template desain siap cetak dari Masga
 */
export type DesignType = 'custom' | 'template';

/**
 * Template Desain Masga Printing
 * Sesuai dengan skema database backend `design_templates`
 */
export interface DesignTemplate {
  id: number;
  name: string;
  image_url: string;
  description?: string;
  category?: string;
}

/**
 * Konfigurasi Validasi File Unggahan
 */
export interface DesignUploadConfig {
  allowedFileTypes: string[];       // ['image/jpeg', 'image/png', 'application/pdf']
  allowedExtensions: string[];      // ['.jpg', '.jpeg', '.png', '.pdf']
  maxSizeBytes: number;             // Maksimal 5MB (5 * 1024 * 1024)
  maxFileSizeLabel: string;         // '5 MB'
}

/**
 * Status State File Desain Kustom yang Diunggah
 */
export interface UploadedFileState {
  file: File;
  name: string;
  sizeFormatted: string;
  sizeBytes: number;
  extension: string;
  previewUrl: string | null;        // Blob / Object URL atau Base64 untuk preview
  isPdf: boolean;
  uploadStatus: 'idle' | 'uploading' | 'uploaded' | 'error';
  uploadProgress: number;           // 0 - 100%
  errorMessage?: string;
  serverFileId?: number;            // ID dari tabel `design_files` setelah disimpan di server
  serverUrl?: string;
}

/**
 * Detail Lengkap Produk untuk Halaman Detail
 */
export interface ProductDetailData {
  id: number | string;
  name: string;
  slug: string;
  description: string;
  category: ProductCategory;
  rating: number;
  soldCount: number;
  imageUrl: string;
  galleryImages?: string[];
  price_min: number;
  price_max: number;
  total_stock: number;
  is_in_stock: boolean;
  variants: ProductVariant[];
  materials: MaterialOption[];
  design_types: DesignType[];
  design_templates: DesignTemplate[];
  upload_config: DesignUploadConfig;
}

/**
 * State Konfigurasi Produk Real-time (Managed via Context API)
 */
export interface ProductConfigState {
  selectedVariant: ProductVariant | null;
  selectedMaterial: MaterialOption | null;
  designType: DesignType;
  selectedTemplate: DesignTemplate | null;
  uploadedFile: UploadedFileState | null;
  quantity: number;
  notes: string;
  // Kalkulasi reaktif real-time:
  unitPrice: number;
  totalPrice: number;
  unitPriceFormatted: string;
  totalPriceFormatted: string;
  isInStock: boolean;
  stockRemaining: number;
  validationErrors: Record<string, string>;
}

/**
 * Action Dispatcher / Handler pada ProductConfigContext
 */
export interface ProductConfigActions {
  setSelectedVariant: (variant: ProductVariant) => void;
  setSelectedMaterial: (material: MaterialOption) => void;
  setDesignType: (type: DesignType) => void;
  setSelectedTemplate: (template: DesignTemplate) => void;
  setUploadedFile: (fileState: UploadedFileState | null) => void;
  removeUploadedFile: () => void;
  setQuantity: (qty: number) => void;
  incrementQuantity: () => void;
  decrementQuantity: () => void;
  setNotes: (notes: string) => void;
  validateConfig: () => boolean;
  handleAddToCart: () => boolean | Promise<boolean>;
}

/**
 * Tipe Props untuk Komponen-komponen Utama
 */
export interface ProductDetailProps {
  productId: string | number;
  initialData?: ProductDetailData;
}

export interface VariantSelectorProps {
  variants: ProductVariant[];
  materials: MaterialOption[];
  designTypes: DesignType[];
  designTemplates: DesignTemplate[];
  className?: string;
}

export interface DesignUploaderProps {
  config?: Partial<DesignUploadConfig>;
  onFileChange?: (fileState: UploadedFileState | null) => void;
  className?: string;
}

export interface ProductGalleryProps {
  name: string;
  mainImage: string;
  galleryImages?: string[];
  category: ProductCategory;
  rating?: number;
  soldCount?: number;
  className?: string;
}

export interface ProductPriceSummaryProps {
  className?: string;
}
