'use client';

import React from 'react';
import Image from 'next/image';
import { ShoppingBag, FileCode2, Palette } from 'lucide-react';
import type { CartItem } from '@/types/cart';
import { resolveApiAssetUrl } from '@/services/apiClient';

interface CheckoutItemsReviewProps {
  items: CartItem[];
}

export const CheckoutItemsReview: React.FC<CheckoutItemsReviewProps> = ({ items }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Rincian Produk Pesanan</h2>
            <p className="text-xs text-slate-500">
              Total <span className="font-semibold text-slate-700">{items.length} macam stiker</span> dalam pesanan ini
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto pr-1">
        {items.map((item) => {
          const variant = item.variant;
          const productName = variant?.product?.name || item.product_name || 'Stiker Custom Masga';
          const price = Number(variant?.price || item.unit_price || 0);
const hasDiscount = Boolean(item.pricing?.has_discount);
const finalUnitPrice = hasDiscount
  ? Number(item.pricing?.discounted_unit_price ?? price)
  : price;
const lineTotal = hasDiscount
  ? Number(item.pricing?.final_subtotal ?? finalUnitPrice * item.quantity)
  : price * item.quantity;
const discountPercentage = Number(item.pricing?.discount_percentage ?? 0);
          const imageSrc = resolveApiAssetUrl(
            variant?.product?.image_url || item.product_image || item.design_template?.image_url
          );
          const weight = (variant?.weight_gram || 5) * item.quantity;

          return (
            <div key={item.id} className="py-3.5 first:pt-1 last:pb-1 flex items-center gap-3.5">
              {/* Thumbnail */}
              <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 relative overflow-hidden shrink-0 flex items-center justify-center">
                {imageSrc ? (
                  <Image
                    src={imageSrc}
                    alt={productName}
                    fill
                    sizes="64px"
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <ShoppingBag className="w-6 h-6 text-slate-400" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">{productName}</h3>
                
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                  {variant?.size_label && (
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-medium text-slate-700">
                      Ukuran: {variant.size_label}
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400">
                    ({weight} gram)
                  </span>
                </div>

                {/* Design Badge */}
                <div className="mt-1 flex items-center gap-1.5">
                  {item.design_type === 'custom' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                      <FileCode2 className="w-3 h-3" />
                      Desain Custom ({item.design_file?.original_name || 'Berkas Terunggah'})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <Palette className="w-3 h-3" />
                      Template: {item.design_template?.name || 'Katalog Pilihan'}
                    </span>
                  )}
                </div>
              </div>

              {/* Price & Quantity */}
              <div className="text-right shrink-0">
  {hasDiscount && (
    <span className="text-xs text-slate-400 line-through block">
      Rp {(price * item.quantity).toLocaleString('id-ID')}
    </span>
  )}

  <span className="text-xs text-slate-500 block">
    {item.quantity} x Rp {finalUnitPrice.toLocaleString('id-ID')}
  </span>

  <span className="text-sm font-bold text-slate-900 block mt-0.5">
    Rp {lineTotal.toLocaleString('id-ID')}
  </span>

  {hasDiscount && (
    <span className="text-[10px] font-semibold text-emerald-600 block mt-1">
      Diskon {discountPercentage}%
    </span>
  )}
</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

