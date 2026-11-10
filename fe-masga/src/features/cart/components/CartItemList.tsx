'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';
import { CartItem } from '@/types/cart';
import CartItemRow from './CartItemRow';

interface CartItemListProps {
  items: CartItem[];
  selectedItemIds: number[];
  updatingItemId?: number | null;
  onToggleSelectAll: () => void;
  onToggleSelectItem: (id: number) => void;
  onUpdateQty: (id: number, newQty: number) => void;
  onDeleteItem: (item: CartItem) => void;
  onClearCartRequest: () => void;
}

export default function CartItemList({
  items,
  selectedItemIds,
  updatingItemId,
  onToggleSelectAll,
  onToggleSelectItem,
  onUpdateQty,
  onDeleteItem,
  onClearCartRequest,
}: CartItemListProps) {
  const isAllSelected = items.length > 0 && selectedItemIds.length === items.length;
  const isPartiallySelected = selectedItemIds.length > 0 && !isAllSelected;

  return (
    <div className="space-y-4">
      {/* Header Actions Card (Pilih Semua & Kosongkan Keranjang) */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white border border-[#E2E8F0] shadow-xs flex items-center justify-between">
        <label className="flex items-center gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isAllSelected}
            ref={(el) => {
              if (el) el.indeterminate = isPartiallySelected;
            }}
            onChange={onToggleSelectAll}
            className="w-5 h-5 rounded-lg border-2 border-[#CBD5E1] text-[#1677FF] focus:ring-[#1677FF] focus:ring-offset-0 cursor-pointer accent-[#1677FF]"
          />
          <span className="text-xs sm:text-sm font-bold text-[#0F172A]">
            Pilih Semua ({items.length} item)
          </span>
        </label>

        <button
          type="button"
          onClick={onClearCartRequest}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Kosongkan</span>
        </button>
      </div>

      {/* List of Cart Items */}
      <div className="space-y-3">
        {items.map((item) => (
          <CartItemRow
            key={item.id}
            item={item}
            isSelected={selectedItemIds.includes(item.id)}
            isUpdating={updatingItemId === item.id}
            onToggleSelect={onToggleSelectItem}
            onUpdateQty={onUpdateQty}
            onDeleteRequest={onDeleteItem}
          />
        ))}
      </div>
    </div>
  );
}

