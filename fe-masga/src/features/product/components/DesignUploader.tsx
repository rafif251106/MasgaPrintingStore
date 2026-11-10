'use client';

import React, { useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Trash2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  FileCheck,
  Info,
  Loader2,
} from 'lucide-react';
import { DesignUploaderProps } from '../types';
import { useDesignUpload } from '../hooks/useDesignUpload';
import { useProductConfig } from '../hooks/useProductConfig';
import { useAuth } from '@/context/AuthContext';

export default function DesignUploader({
  config: customConfig,
  onFileChange,
  className = '',
}: DesignUploaderProps) {
  const { uploadedFile, setUploadedFile, removeUploadedFile, validationErrors } =
    useProductConfig();
  const { token } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    fileState,
    isDragging,
    validationError,
    removeFile,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileInputChange,
    config,
  } = useDesignUpload({
    config: customConfig,
    initialFile: uploadedFile,
    token,
    onFileAccepted: (acceptedFile) => {
      setUploadedFile(acceptedFile);
      if (onFileChange) onFileChange(acceptedFile);
    },
    onFileRemoved: () => {
      removeUploadedFile();
      if (onFileChange) onFileChange(null);
    },
  });

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const currentFile = fileState || uploadedFile;
  const activeError = validationError || validationErrors.design;

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
          <UploadCloud className="w-3.5 h-3.5 text-[#1183BA]" />
          <span>Unggah File Desain Custom</span>
          <span className="text-red-500">*</span>
        </label>
        <span className="text-[11px] text-[#64748B]">Maks. {config.maxFileSizeLabel}</span>
      </div>

      {/* Hidden Native File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Pilih file desain kustom"
      />

      {/* A. STATE JIKA BELUM ADA FILE (DRAG & DROP DROPZONE) */}
      {!currentFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleBrowseClick}
          className={`relative border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center transition-all cursor-pointer select-none group ${
            isDragging
              ? 'border-[#1183BA] bg-[#E7F8FF] scale-[1.01] shadow-md'
              : activeError
              ? 'border-red-400 bg-red-50/40 hover:bg-red-50/70'
              : 'border-[#9ED9FF] hover:border-[#1183BA] bg-gradient-to-b from-[#E7F8FF] to-white hover:bg-[#E7F8FF]/40'
          }`}
        >
          {/* Upload Graphic Icon */}
          <div
            className={`w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${
              isDragging
                ? 'bg-[#1183BA] text-white shadow-lg shadow-[#1183BA]/30'
                : 'bg-white border border-[#C5E8FF] text-[#1183BA] shadow-xs'
            }`}
          >
            <UploadCloud className="w-7 h-7" />
          </div>

          <p className="text-xs sm:text-sm font-bold text-[#0F172A] mb-1">
            {isDragging ? (
              <span className="text-[#1183BA]">Lepaskan file di sini...</span>
            ) : (
              <span>
                Tarik & letakkan file desain di sini, atau{' '}
                <span className="text-[#1183BA] underline decoration-2 underline-offset-2 hover:text-[#0F73A5]">
                  Pilih dari Komputer
                </span>
              </span>
            )}
          </p>

          <p className="text-[11px] text-[#64748B] max-w-sm mx-auto">
            Mendukung format: <strong className="text-[#0F172A]">JPG, PNG, PDF</strong> (Ukuran maksimal{' '}
            <strong className="text-[#0F172A]">{config.maxFileSizeLabel}</strong>)
          </p>
        </div>
      ) : (
        /* B. STATE JIKA FILE SUDAH DIPILIH (FILE PREVIEW CARD) */
        <div className="bg-white rounded-2xl border border-[#9ED9FF] p-4 shadow-xs space-y-3 animate-fadeIn">
          <div className="flex items-center gap-3">
            {/* 1. Preview Visual: Gambar Thumbnail / PDF Document Icon */}
            <div className="w-16 h-16 rounded-xl bg-slate-50 border border-[#E2E8F0] flex items-center justify-center overflow-hidden shrink-0 relative">
              {currentFile.isPdf ? (
                <div className="flex flex-col items-center justify-center p-2 text-center">
                  <FileText className="w-7 h-7 text-red-500" />
                  <span className="text-[8px] font-black uppercase text-red-600 tracking-wider mt-0.5">
                    PDF
                  </span>
                </div>
              ) : currentFile.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentFile.previewUrl}
                  alt={currentFile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <FileCheck className="w-7 h-7 text-[#1183BA]" />
              )}
            </div>

            {/* 2. File Info Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded-md bg-[#E7F8FF] text-[#1183BA] text-[9px] font-black uppercase">
                  {currentFile.extension}
                </span>
                <p className="text-xs font-bold text-[#0F172A] truncate" title={currentFile.name}>
                  {currentFile.name}
                </p>
              </div>

              <p className="text-[11px] text-[#64748B] mt-0.5">
                Ukuran: <span className="font-semibold text-[#0F172A]">{currentFile.sizeFormatted}</span>
              </p>

              <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium mt-1">
                {currentFile.uploadStatus === 'uploading' ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1183BA]" />
                    <span className="text-[#1183BA]">Mengunggah ke server...</span>
                  </>
                ) : currentFile.uploadStatus === 'error' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                    <span className="text-red-500">Gagal diunggah</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Tersimpan di server</span>
                  </>
                )}
              </div>
            </div>

            {/* 3. Action Buttons (Ganti & Hapus) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleBrowseClick}
                disabled={currentFile.uploadStatus === 'uploading'}
                title="Ganti File"
                className="p-2 rounded-xl border border-[#E2E8F0] hover:border-[#1183BA] text-[#64748B] hover:text-[#1183BA] bg-white hover:bg-[#E7F8FF] transition-all cursor-pointer shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={removeFile}
                disabled={currentFile.uploadStatus === 'uploading'}
                title="Hapus File"
                className="p-2 rounded-xl border border-[#E2E8F0] hover:border-red-300 text-[#64748B] hover:text-red-500 bg-white hover:bg-red-50 transition-all cursor-pointer shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ERROR MESSAGE ALERT */}
      {activeError && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-600 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-bold">File tidak valid</p>
            <p className="text-[11px] text-red-500 mt-0.5">{activeError}</p>
          </div>
        </div>
      )}

      {/* PRINT QUALITY SPECIFICATION TIP */}
      <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2 text-[11px] text-[#64748B]">
        <Info className="w-4 h-4 text-[#1183BA] shrink-0 mt-0.5" />
        <p>
          <strong>Tips Hasil Cetak Tajam:</strong> Gunakan resolusi file minimal{' '}
          <strong className="text-[#0F172A]">300 DPI</strong> dalam format warna CMYK. Pastikan font
          telah di-convert ke kurva/outline jika menggunakan format PDF.
        </p>
      </div>
    </div>
  );
}
