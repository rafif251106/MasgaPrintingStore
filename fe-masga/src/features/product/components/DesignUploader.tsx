'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck,
  FileText,
  Loader2,
  Crop,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { DesignUploaderProps, UploadedFileState } from '../types';
import { useDesignUpload } from '../hooks/useDesignUpload';
import { useProductConfig } from '../hooks/useProductConfig';

type CropRatio = 'original' | '1:1' | '4:3' | '3:4';
type CropShape = 'square' | 'circle';

function getCropTargetRatio(ratio: CropRatio, shape: CropShape, sourceRatio: number) {
  if (shape === 'circle' || ratio === '1:1') return 1;
  if (ratio === '4:3') return 4 / 3;
  if (ratio === '3:4') return 3 / 4;
  return sourceRatio;
}

function cropFile(file: File, ratio: CropRatio, shape: CropShape, positionX: number, positionY: number, zoom: number): Promise<File> {
  if (file.type === 'application/pdf') return Promise.resolve(file);
  if (ratio === 'original' && shape === 'square' && zoom === 1 && positionX === 0.5 && positionY === 0.5) return Promise.resolve(file);

  return new Promise((resolve, reject) => {
    const sourceUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      URL.revokeObjectURL(sourceUrl);
      const sourceRatio = image.naturalWidth / image.naturalHeight;
      const targetRatio = getCropTargetRatio(ratio, shape, sourceRatio);
      const baseCropWidth = sourceRatio > targetRatio ? image.naturalHeight * targetRatio : image.naturalWidth;
      const baseCropHeight = sourceRatio > targetRatio ? image.naturalHeight : image.naturalWidth / targetRatio;
      const cropWidth = baseCropWidth / zoom;
      const cropHeight = baseCropHeight / zoom;
      const cropX = (image.naturalWidth - cropWidth) * positionX;
      const cropY = (image.naturalHeight - cropHeight) * positionY;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(cropWidth));
      canvas.height = Math.max(1, Math.round(cropHeight));
      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Pratinjau crop tidak dapat dibuat.'));
        return;
      }

      if (shape === 'circle') {
        context.beginPath();
        context.arc(canvas.width / 2, canvas.height / 2, Math.min(canvas.width, canvas.height) / 2, 0, Math.PI * 2);
        context.clip();
      }
      context.drawImage(image, cropX, cropY, cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
      const outputType = shape === 'circle' ? 'image/png' : (file.type || 'image/png');
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('File hasil crop tidak dapat dibuat.'));
          return;
        }
        const basename = file.name.replace(/\.[^.]+$/, '');
        const extension = outputType === 'image/png' ? 'png' : 'jpg';
        resolve(new File([blob], `${basename}-crop.${extension}`, { type: outputType }));
      }, outputType, 0.94);
    };
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      reject(new Error('Gambar tidak dapat dibuka untuk dipotong.'));
    };
    image.src = sourceUrl;
  });
}

export default function DesignUploader({
  config: customConfig,
  onFileChange,
  className = '',
}: DesignUploaderProps) {
  const { uploadedFile, setUploadedFile, validationErrors } = useProductConfig();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cropPreviewUrlRef = useRef<string | null>(null);
  const dialogPreviewUrlRef = useRef<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [isCropDialogOpen, setIsCropDialogOpen] = useState(false);
  const [draftRatio, setDraftRatio] = useState<CropRatio>('original');
  const [draftShape, setDraftShape] = useState<CropShape>('square');
  const [draftPosition, setDraftPosition] = useState({ x: 0.5, y: 0.5 });
  const [draftZoom, setDraftZoom] = useState(1);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [dialogPreviewUrl, setDialogPreviewUrl] = useState<string | null>(null);
  const [sourceAspectRatio, setSourceAspectRatio] = useState(1);
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dragRef = useRef<{ pointerId: number; x: number; y: number; positionX: number; positionY: number } | null>(null);

  const acceptLocalFile = useCallback((file: UploadedFileState) => {
    if (cropPreviewUrlRef.current) URL.revokeObjectURL(cropPreviewUrlRef.current);
    cropPreviewUrlRef.current = null;
    setUploadedFile(file);
    onFileChange?.(file);
  }, [onFileChange, setUploadedFile]);

  const {
    fileState,
    updateFileState,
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
    onFileAccepted: acceptLocalFile,
    onFileRemoved: () => {
      setUploadedFile(null);
      onFileChange?.(null);
    },
  });

  const currentFile = uploadedFile || fileState;
  const activeError = validationError || validationErrors.design;

  useEffect(() => () => {
    if (cropPreviewUrlRef.current) URL.revokeObjectURL(cropPreviewUrlRef.current);
    if (dialogPreviewUrlRef.current) URL.revokeObjectURL(dialogPreviewUrlRef.current);
  }, []);

  // Lock body scroll when crop dialog is open
  useEffect(() => {
    if (isCropDialogOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isCropDialogOpen]);

  const closeCropDialog = useCallback(() => {
    setIsCropDialogOpen(false);
    setDialogPreviewUrl(null);
    setShowExitConfirm(false);
    if (dialogPreviewUrlRef.current) URL.revokeObjectURL(dialogPreviewUrlRef.current);
    dialogPreviewUrlRef.current = null;
  }, []);

  const requestCloseCropDialog = useCallback(() => {
    setShowExitConfirm(true);
  }, []);

  useEffect(() => {
    if (!isCropDialogOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isCropping) return;
      if (showExitConfirm) setShowExitConfirm(false);
      else requestCloseCropDialog();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCropDialogOpen, isCropping, requestCloseCropDialog, showExitConfirm]);

  const openCropDialog = () => {
    if (!currentFile || currentFile.isPdf) return;
    if (dialogPreviewUrlRef.current) URL.revokeObjectURL(dialogPreviewUrlRef.current);
    const sourceUrl = URL.createObjectURL(currentFile.sourceFile || currentFile.file);
    dialogPreviewUrlRef.current = sourceUrl;
    setDialogPreviewUrl(sourceUrl);
    setDraftRatio(currentFile.cropRatio ?? 'original');
    setDraftShape(currentFile.cropShape ?? 'square');
    setDraftPosition(currentFile.cropPosition ?? { x: 0.5, y: 0.5 });
    setDraftZoom(currentFile.cropZoom ?? 1);
    setShowExitConfirm(false);
    setIsCropDialogOpen(true);
  };

  const applyCrop = async (nextRatio: CropRatio, nextShape: CropShape, position = draftPosition) => {
    if (!currentFile || currentFile.isPdf) return false;
    setIsCropping(true);
    try {
      const sourceFile = currentFile.sourceFile || currentFile.file;
      const croppedFile = await cropFile(sourceFile, nextRatio, nextShape, position.x, position.y, draftZoom);
      if (croppedFile.size > config.maxSizeBytes) {
        throw new Error(`Hasil crop melebihi batas ${config.maxFileSizeLabel}. Pilih rasio lain atau gunakan gambar yang lebih kecil.`);
      }
      const previewUrl = URL.createObjectURL(croppedFile);
      if (cropPreviewUrlRef.current) URL.revokeObjectURL(cropPreviewUrlRef.current);
      cropPreviewUrlRef.current = previewUrl;
      const extension = croppedFile.name.match(/\.[0-9a-z]+$/i)?.[0]?.slice(1).toUpperCase() || 'IMG';
      const nextFile: UploadedFileState = {
        ...currentFile,
        file: croppedFile,
        sourceFile,
        cropRatio: nextRatio,
        cropShape: nextShape,
        cropPosition: position,
        cropZoom: draftZoom,
        name: croppedFile.name,
        extension,
        sizeBytes: croppedFile.size,
        sizeFormatted: croppedFile.size < 1024 * 1024
          ? `${(croppedFile.size / 1024).toFixed(1)} KB`
          : `${(croppedFile.size / (1024 * 1024)).toFixed(2)} MB`,
        previewUrl,
        uploadStatus: 'idle',
        uploadProgress: 0,
        serverFileId: undefined,
        serverUrl: undefined,
        errorMessage: undefined,
      };
      updateFileState(nextFile);
      setUploadedFile(nextFile);
      onFileChange?.(nextFile);
      return true;
    } catch (error) {
      setUploadedFile({
        ...currentFile,
        uploadStatus: 'error',
        errorMessage: error instanceof Error ? error.message : 'Gambar gagal dipotong.',
      });
      return false;
    } finally {
      setIsCropping(false);
    }
  };

  const handleRemoveFile = () => {
    if (cropPreviewUrlRef.current) URL.revokeObjectURL(cropPreviewUrlRef.current);
    cropPreviewUrlRef.current = null;
    removeFile();
  };

  const cropTargetRatio = getCropTargetRatio(draftRatio, draftShape, sourceAspectRatio);
  const cropImageWidthPercent = Math.max(1, sourceAspectRatio / cropTargetRatio) * draftZoom * 100;
  const cropImageHeightPercent = Math.max(1, cropTargetRatio / sourceAspectRatio) * draftZoom * 100;

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F172A] sm:text-xs">
          <UploadCloud className="h-3.5 w-3.5 text-[#1183BA]" />
          <span>File desain</span>
          <span className="text-red-500">*</span>
        </label>
        <span className="shrink-0 text-[10px] text-[#64748B] sm:text-[11px]">Maks. {config.maxFileSizeLabel}</span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
        onChange={handleFileInputChange}
        className="hidden"
        aria-label="Pilih file desain kustom"
      />

      {!currentFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border border-dashed p-4 text-center transition sm:p-7 ${
            isDragging ? 'border-[#1183BA] bg-[#E7F8FF]' : activeError ? 'border-red-400 bg-red-50/40' : 'border-[#9ED9FF] bg-[#F8FCFF] hover:border-[#1183BA]'
          }`}
        >
          <UploadCloud className="mx-auto mb-2 h-7 w-7 text-[#1183BA]" />
          <p className="text-xs font-semibold text-[#0F172A]">Pilih file desain JPG, PNG, atau PDF</p>
          <p className="mt-1 text-[10px] text-[#64748B]">Klik untuk memilih file dari perangkat.</p>
        </div>
      ) : (
        <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-3 sm:p-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 sm:h-12 sm:w-12">
              {currentFile.isPdf ? (
                <FileText className="h-5 w-5 text-red-500" />
              ) : currentFile.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={currentFile.previewUrl} alt="" className="h-full w-full object-contain" />
              ) : <FileCheck className="h-5 w-5 text-[#1183BA]" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0F172A]" title={currentFile.name}>{currentFile.name}</p>
              <p className="mt-0.5 text-[10px] text-[#64748B]">{currentFile.sizeFormatted}</p>
              <div className="mt-0.5 flex items-center gap-1 text-[10px] font-medium">
                {currentFile.uploadStatus === 'uploading' ? (
                  <><Loader2 className="h-3 w-3 animate-spin text-[#1183BA]" /><span className="text-[#1183BA]">Mengunggah...</span></>
                ) : currentFile.uploadStatus === 'uploaded' ? (
                  <><CheckCircle2 className="h-3 w-3 text-emerald-600" /><span className="text-emerald-600">File sudah diunggah</span></>
                ) : currentFile.uploadStatus === 'error' ? (
                  <><AlertCircle className="h-3 w-3 text-red-500" /><span className="truncate text-red-500">{currentFile.errorMessage || 'File gagal diproses'}</span></>
                ) : currentFile.errorMessage ? (
                  <><AlertCircle className="h-3 w-3 text-red-500" /><span className="truncate text-red-500">{currentFile.errorMessage}</span></>
                ) : (
                  <><CheckCircle2 className="h-3 w-3 text-emerald-600" /><span className="text-emerald-700">Tersimpan di perangkat</span></>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={currentFile.uploadStatus === 'uploading'} aria-label="Ganti file" className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 disabled:opacity-40">
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={handleRemoveFile} disabled={currentFile.uploadStatus === 'uploading'} aria-label="Hapus file" className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {!currentFile.isPdf && (
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <p className="min-w-0 truncate text-[10px] text-slate-500">
                Crop: {currentFile.cropShape === 'circle' ? 'Bulat' : 'Kotak'} / {currentFile.cropRatio === 'original' ? 'Asli' : currentFile.cropRatio || 'Asli'}
              </p>
              <button type="button" onClick={openCropDialog} disabled={currentFile.uploadStatus === 'uploading'} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#C5E8FF] bg-[#F4FAFF] px-2.5 py-1.5 text-[10px] font-semibold text-[#1264D8] hover:bg-[#EAF4FF] disabled:opacity-40">
                <Crop className="h-3.5 w-3.5" />Atur crop
              </button>
            </div>
          )}
        </div>
      )}

      {activeError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5 text-[11px] text-red-600">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      {isCropDialogOpen && currentFile && dialogPreviewUrl && !showExitConfirm && mounted && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-5 animate-fadeIn"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isCropping) {
              requestCloseCropDialog();
            }
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isCropping) {
              requestCloseCropDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="crop-dialog-title"
            className="max-h-[94dvh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:max-w-md sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h2 id="crop-dialog-title" className="text-sm font-bold text-slate-900">Atur Crop Desain</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">Sesuaikan posisi, bentuk, dan rasio gambar stiker.</p>
              </div>
              <button
                type="button"
                onClick={requestCloseCropDialog}
                disabled={isCropping}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50 transition cursor-pointer"
                aria-label="Tutup crop"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-center rounded-2xl bg-slate-100 p-4">
                <div
                  className={`relative aspect-square w-full max-w-64 touch-none select-none overflow-hidden bg-white shadow-md ${draftShape === 'circle' ? 'rounded-full' : 'rounded-xl'}`}
                  style={{ aspectRatio: cropTargetRatio, touchAction: 'none' }}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, positionX: draftPosition.x, positionY: draftPosition.y };
                  }}
                  onPointerMove={(event) => {
                    const drag = dragRef.current;
                    if (!drag || drag.pointerId !== event.pointerId) return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    setDraftPosition({
                      x: Math.max(0, Math.min(1, drag.positionX - (event.clientX - drag.x) / (bounds.width * (cropImageWidthPercent / 100 - 1) || bounds.width))),
                      y: Math.max(0, Math.min(1, drag.positionY - (event.clientY - drag.y) / (bounds.height * (cropImageHeightPercent / 100 - 1) || bounds.height))),
                    });
                  }}
                  onPointerUp={(event) => { if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null; }}
                  onPointerCancel={() => { dragRef.current = null; }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dialogPreviewUrl}
                    alt="Pratinjau crop"
                    draggable={false}
                    onLoad={(event) => setSourceAspectRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight || 1)}
                    style={{
                      position: 'absolute',
                      left: `${draftPosition.x * (100 - cropImageWidthPercent)}%`,
                      top: `${draftPosition.y * (100 - cropImageHeightPercent)}%`,
                      width: `${cropImageWidthPercent}%`,
                      height: `${cropImageHeightPercent}%`,
                      maxWidth: 'none',
                    }}
                    className="pointer-events-none select-none"
                  />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }, (_, index) => <span key={index} className={`${index % 3 < 2 ? 'border-r border-white/75' : ''} ${index < 6 ? 'border-b border-white/75' : ''}`} />)}
                  </div>
                  <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/60" />
                </div>
              </div>

              {/* Slider Pengaturan Posisi & Zoom */}
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                  <span className="text-[11px] font-bold text-slate-800">
                    Slider Posisi & Skala
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftPosition({ x: 0.5, y: 0.5 });
                      setDraftZoom(1);
                    }}
                    className="text-[10px] font-semibold text-[#1677FF] hover:underline cursor-pointer"
                  >
                    Pusatkan ke Tengah
                  </button>
                </div>

                {/* Slider Zoom */}
                <label className="block space-y-1 text-[11px] font-medium text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>Perbesar / Perkecil (Zoom)</span>
                    <span className="font-bold text-[#1677FF]">{draftZoom.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={draftZoom}
                    onChange={(event) => setDraftZoom(Number(event.target.value))}
                    className="h-2 w-full cursor-pointer accent-[#1677FF]"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>1.0×</span>
                    <span>2.0×</span>
                    <span>3.0×</span>
                  </div>
                </label>

                {/* Slider Geser Kiri / Kanan */}
                <label className="block space-y-1 text-[11px] font-medium text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>Geser Posisi Kiri / Kanan</span>
                    <span className="font-bold text-[#1677FF]">{Math.round(draftPosition.x * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(draftPosition.x * 100)}
                    onChange={(event) =>
                      setDraftPosition((pos) => ({ ...pos, x: Number(event.target.value) / 100 }))
                    }
                    className="h-2 w-full cursor-pointer accent-[#1677FF]"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Kiri (0%)</span>
                    <span>Tengah (50%)</span>
                    <span>Kanan (100%)</span>
                  </div>
                </label>

                {/* Slider Geser Atas / Bawah */}
                <label className="block space-y-1 text-[11px] font-medium text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>Geser Posisi Atas / Bawah</span>
                    <span className="font-bold text-[#1677FF]">{Math.round(draftPosition.y * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={Math.round(draftPosition.y * 100)}
                    onChange={(event) =>
                      setDraftPosition((pos) => ({ ...pos, y: Number(event.target.value) / 100 }))
                    }
                    className="h-2 w-full cursor-pointer accent-[#1677FF]"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Atas (0%)</span>
                    <span>Tengah (50%)</span>
                    <span>Bawah (100%)</span>
                  </div>
                </label>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Bentuk Pemotongan</p>
                <div className="flex gap-2">
                  {(['square', 'circle'] as CropShape[]).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => setDraftShape(shape)}
                      className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition cursor-pointer ${
                        draftShape === shape
                          ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1264D8] shadow-xs'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {shape === 'square' ? 'Kotak' : 'Bulat'}
                    </button>
                  ))}
                </div>
              </div>

              {draftShape === 'square' && (
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Rasio Aspek</p>
                  <div className="flex flex-wrap gap-2">
                    {(['original', '1:1', '4:3', '3:4'] as CropRatio[]).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setDraftRatio(ratio)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                          draftRatio === ratio
                            ? 'border-[#1677FF] bg-[#EAF4FF] text-[#1264D8] shadow-xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {ratio === 'original' ? 'Asli' : ratio}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2.5 border-t border-slate-100 px-5 py-3.5">
              <button
                type="button"
                onClick={requestCloseCropDialog}
                disabled={isCropping}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await applyCrop(draftRatio, draftShape, draftPosition)) closeCropDialog();
                }}
                disabled={isCropping || currentFile.uploadStatus === 'uploading'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1677FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1264D8] shadow-sm transition disabled:opacity-60 cursor-pointer"
              >
                {isCropping && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Terapkan Crop
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* POP UP KONFIRMASI MENUTUPI SELURUH LAYAR */}
      {isCropDialogOpen && showExitConfirm && mounted && createPortal(
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn"
          role="presentation"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="crop-exit-title"
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-black/5 animate-scaleIn"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 id="crop-exit-title" className="text-base font-bold text-slate-900">
                Batalkan Pengaturan Crop?
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Pengaturan posisi, skala perbesaran, atau bentuk potongan gambar belum diterapkan. Apakah Anda yakin ingin keluar?
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Lanjut Edit
              </button>
              <button
                type="button"
                onClick={closeCropDialog}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 shadow-sm transition cursor-pointer"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
