'use client';

import React, { useState } from 'react';
import { X, Plus, AlertCircle, Layers } from 'lucide-react';
import Button from '@/components/ui/Button';
import { AdminCategory } from '@/types/adminProduct';
import { adminProductService } from '@/services/adminProductService';

interface CategoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newCategory: AdminCategory) => void;
}

export default function CategoryFormModal({
  isOpen,
  onClose,
  onSuccess,
}: CategoryFormModalProps) {
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('Nama kategori wajib diisi.');
      return;
    }
    if (trimmed.length < 2) {
      setErrorMsg('Nama kategori minimal 2 karakter.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const res = await adminProductService.createCategory({ name: trimmed });
    setSubmitting(false);

    if (res.success && res.data) {
      setName('');
      onSuccess(res.data);
      onClose();
    } else {
      setErrorMsg(res.error || 'Gagal menambahkan kategori. Nama mungkin sudah ada.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div
        className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-[#E2E8F0] transform transition-all animate-scaleUp"
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
      >
        <div className="flex items-start justify-between pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 id="category-modal-title" className="text-base font-bold text-[#0F172A]">
                Tambah Kategori Produk
              </h3>
              <p className="text-[11px] text-[#64748B]">Buat kategori stiker baru untuk katalog</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-1 rounded-full text-[#94A3B8] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#0F172A] block">
              Nama Kategori <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Contoh: Stiker Die Cut, Hologram, Label Box"
              className="w-full px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-[#CBD5E1] focus:border-[#1677FF] focus:ring-2 focus:ring-[#1677FF]/20 focus:outline-hidden text-[#0F172A] placeholder:text-[#94A3B8]"
            />
            <p className="text-[10px] text-[#64748B]">
              Slug URL akan digenerasi secara otomatis dari nama kategori.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={submitting}
              className="rounded-full px-4 text-xs font-semibold"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={submitting}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="rounded-full px-5 text-xs font-bold shadow-md shadow-[#1677FF]/20"
            >
              Simpan Kategori
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

