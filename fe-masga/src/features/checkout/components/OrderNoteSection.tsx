'use client';

import React from 'react';
import { FileText, Sparkles } from 'lucide-react';

interface OrderNoteSectionProps {
  note: string;
  onChange: (value: string) => void;
  maxLength?: number;
}

const QUICK_SUGGESTIONS = [
  'Laminasi Glossy mengkilap',
  'Laminasi Doff (matte) halus',
  'Potong die-cut garis putih 2mm',
  'Tolong packing kardus kaku tebal',
  'Cetak warna cerah & kontras tinggi',
];

export const OrderNoteSection: React.FC<OrderNoteSectionProps> = ({
  note,
  onChange,
  maxLength = 500,
}) => {
  const currentLength = note.length;

  const handleAddChip = (text: string) => {
    if (note.includes(text)) return;
    const separator = note.trim().length > 0 ? ', ' : '';
    const newNote = `${note}${separator}${text}`;
    if (newNote.length <= maxLength) {
      onChange(newNote);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Catatan Pesanan Cetak</h2>
            <p className="text-xs text-slate-500">
              Instruksi khusus produksi, finishing stiker, atau packing paket
            </p>
          </div>
        </div>

        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
            currentLength > maxLength * 0.9
              ? 'bg-amber-100 text-amber-800'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {currentLength} / {maxLength}
        </span>
      </div>

      <div className="space-y-3">
        <textarea
          rows={3}
          maxLength={maxLength}
          value={note}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Contoh: Mohon potong die-cut presisi sesuai garis tepi putih 2mm, laminasi doff, dan bungkus kardus tebal..."
          className="w-full p-3.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 resize-none transition"
        />

        {/* Quick Suggestion Chips */}
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            <span>Saran instruksi cepat untuk tim produksi:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => handleAddChip(suggestion)}
                className="text-xs py-1 px-2.5 rounded-lg bg-purple-50/70 hover:bg-purple-100 text-purple-800 border border-purple-200/80 transition"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

