'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { UploadedFileState, DesignUploadConfig } from '../types';

export const DEFAULT_UPLOAD_CONFIG: DesignUploadConfig = {
  allowedFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.pdf'],
  maxSizeBytes: 5 * 1024 * 1024, // 5 MB
  maxFileSizeLabel: '5 MB',
};

export interface UseDesignUploadOptions {
  config?: Partial<DesignUploadConfig>;
  initialFile?: UploadedFileState | null;
  onFileAccepted?: (fileState: UploadedFileState) => void;
  onFileRemoved?: () => void;
}

export function useDesignUpload({
  config: customConfig,
  initialFile = null,
  onFileAccepted,
  onFileRemoved,
}: UseDesignUploadOptions = {}) {
  const config = { ...DEFAULT_UPLOAD_CONFIG, ...customConfig };

  const [fileState, setFileState] = useState<UploadedFileState | null>(initialFile);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Simpan ref object URL untuk mencegah memory leak
  const activeBlobUrlRef = useRef<string | null>(null);

  // Bersihkan object URL saat unmount atau saat file diganti
  const revokeActiveBlob = useCallback(() => {
    if (activeBlobUrlRef.current) {
      URL.revokeObjectURL(activeBlobUrlRef.current);
      activeBlobUrlRef.current = null;
    }
  }, []);

  const updateFileState = useCallback((nextFile: UploadedFileState) => {
    setFileState(nextFile);
  }, []);

  useEffect(() => {
    return () => {
      revokeActiveBlob();
    };
  }, [revokeActiveBlob]);

  /**
   * Format ukuran file menjadi representasi KB / MB yang ramah pengguna
   */
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(2)} MB`;
  };

  /**
   * Validasi integritas file: ekstensi, mime-type, dan batas ukuran 5MB
   */
  const validateFile = useCallback(
    (file: File): { isValid: boolean; error?: string } => {
      const fileName = file.name.toLowerCase();
      const fileType = file.type.toLowerCase();

      // 1. Validasi Ekstensi File
      const hasValidExt = config.allowedExtensions.some((ext) => fileName.endsWith(ext));
      // Fallback check mime type jika browser tidak sertakan ekstensi di nama
      const hasValidMime = config.allowedFileTypes.includes(fileType);

      if (!hasValidExt && !hasValidMime) {
        return {
          isValid: false,
          error: `Format file "${file.name}" tidak didukung. Mohon unggah file format JPG, PNG, atau PDF.`,
        };
      }

      // 2. Validasi Batas Ukuran File (Maksimal 5MB)
      if (file.size > config.maxSizeBytes) {
        const currentSize = formatFileSize(file.size);
        return {
          isValid: false,
          error: `Ukuran file melebihi batas maksimal ${config.maxFileSizeLabel}. (Ukuran file Anda: ${currentSize}).`,
        };
      }

      // 3. Validasi file tidak kosong (0 bytes)
      if (file.size === 0) {
        return {
          isValid: false,
          error: 'File yang dipilih rusak atau kosong (0 bytes). Silakan pilih file lain.',
        };
      }

      return { isValid: true };
    },
    [config.allowedExtensions, config.allowedFileTypes, config.maxFileSizeLabel, config.maxSizeBytes]
  );

  /**
   * Validasi dan siapkan preview file secara lokal. Upload dilakukan saat tambah ke keranjang.
   */
  const processFile = useCallback(
    async (file: File) => {
      setValidationError(null);

      const validation = validateFile(file);
      if (!validation.isValid) {
        setValidationError(validation.error || 'File tidak valid.');
        return false;
      }

      // Bersihkan preview blob lama jika ada
      revokeActiveBlob();

      const isPdf =
        file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

      let previewUrl: string | null = null;
      if (!isPdf) {
        previewUrl = URL.createObjectURL(file);
        activeBlobUrlRef.current = previewUrl;
      }

      const extMatch = file.name.match(/\.[0-9a-z]+$/i);
      const extension = extMatch ? extMatch[0].toUpperCase().replace('.', '') : (isPdf ? 'PDF' : 'IMG');

      // Set state uploading sementara sambil menunggu respons BE
      const localFileState: UploadedFileState = {
        file,
        sourceFile: file,
        cropRatio: 'original',
        cropShape: 'square',
        name: file.name,
        sizeFormatted: formatFileSize(file.size),
        sizeBytes: file.size,
        extension,
        previewUrl,
        isPdf,
        uploadStatus: 'idle',
        uploadProgress: 0,
      };
      setFileState(localFileState);
      if (onFileAccepted) {
        onFileAccepted(localFileState);
      }

      return true;
    },
    [validateFile, revokeActiveBlob, onFileAccepted]
  );

  /**
   * Drag & Drop event handlers
   */
  const handleDragOver = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const droppedFiles = e.dataTransfer.files;
      if (droppedFiles && droppedFiles.length > 0) {
        void processFile(droppedFiles[0]);
      }
    },
    [processFile]
  );

  /**
   * File input change handler (Browse file manual)
   */
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = e.target.files;
      if (selectedFiles && selectedFiles.length > 0) {
        void processFile(selectedFiles[0]);
      }
      // Reset value agar pengguna dapat memilih ulang file yang sama jika diinginkan
      e.target.value = '';
    },
    [processFile]
  );

  /**
   * Hapus file yang sudah terpilih
   */
  const removeFile = useCallback(() => {
    revokeActiveBlob();
    setFileState(null);
    setValidationError(null);
    if (onFileRemoved) {
      onFileRemoved();
    }
  }, [revokeActiveBlob, onFileRemoved]);

  return {
    fileState,
    updateFileState,
    isDragging,
    validationError,
    processFile,
    removeFile,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileInputChange,
    config,
  };
}
