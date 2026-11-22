'use client';

import React from 'react';
import { Sparkles, FileText, LayoutTemplate, Tag } from 'lucide-react';
import type { OrderHistoryItem } from '@/types/orderHistory';

interface OrderDetailItemsProps {
  items: OrderHistoryItem[];
  note?: string | null;
}

function formatCurrency(amount: number | string): string {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
}

export const OrderDetailItems: React.FC<OrderDetailItemsProps> = ({ items, note }) => {
  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
            Rincian Produk Dipesan
          </h3>
          <p className="text-xs text-[#64748B]">
            Daftar stiker custom dan spesifikasi cetak pesanan Anda.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0]">
          {items.length} Item
        </span>
      </div>

      {/* List Item */}
      <div className="divide-y divide-[#F1F5F9]">
        {items.map((item) => {
          const discount = Number(item.discount_amount) || 0;

          return (
            <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF4FF] text-[#1677FF] flex items-center justify-center shrink-0 border border-[#C5E8FF] shadow-2xs">
                  <Sparkles className="w-6 h-6" />
                </div>

                <div className="min-w-0 space-y-1">
                  <h4 className="text-sm font-bold text-[#0F172A] leading-snug">
                    {item.product_name}
                  </h4>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span>
                      Varian Ukuran: <strong className="text-[#0F172A] font-semibold">{item.size_label}</strong>
                    </span>
                    <span className="text-[#CBD5E1]">&bull;</span>
                    <span>
                      Kuantitas: <strong className="text-[#0F172A] font-semibold">{item.quantity} pcs</strong>
                    </span>
                  </div>

                  {/* Badge Desain */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {item.design_type && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F1F5F9] text-[10px] text-[#475569] font-bold uppercase tracking-wider">
                        {item.design_type === 'custom' ? (
                          <FileText className="w-3 h-3 text-[#1677FF]" />
                        ) : (
                          <LayoutTemplate className="w-3 h-3 text-purple-600" />
                        )}
                        <span>{item.design_type}</span>
                      </span>
                    )}

                    {item.design_type === 'custom' && item.design_file && (
                      <a
                        href={item.design_file.file_path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1677FF] hover:underline"
                      >
                        <FileText className="w-3 h-3" />
                        {item.design_file.original_name}
                      </a>
                    )}

                    {item.design_type === 'template' && item.design_template && (
                      <span className="text-xs text-[#64748B]">
                        Template: {item.design_template.name}
                      </span>
                    )}

                    {discount > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-[10px] text-emerald-700 font-bold border border-emerald-200">
                        <Tag className="w-3 h-3" />
                        <span>Hemat {formatCurrency(discount)}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Harga Subtotal per Item */}
              <div className="text-right sm:shrink-0 self-end sm:self-start">
                <span className="text-sm sm:text-base font-black text-[#0F172A] block">
                  {formatCurrency(item.subtotal)}
                </span>
                <span className="text-[11px] text-[#94A3B8]">
                  @{formatCurrency(item.unit_price)} × {item.quantity}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Catatan Pesanan Jika Tersedia */}
      {note && (
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 space-y-1">
          <p className="font-bold flex items-center gap-1.5 text-amber-800">
            <span>Catatan untuk Percetakan:</span>
          </p>
          <p className="italic leading-relaxed text-amber-950">&ldquo;{note}&rdquo;</p>
        </div>
      )}
    </div>
  );
};
