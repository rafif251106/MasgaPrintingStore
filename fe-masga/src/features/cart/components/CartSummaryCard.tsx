'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShoppingCart, ArrowRight, ShieldCheck, Truck, Package, Info } from 'lucide-react';
import Button from '@/components/ui/Button';
import { formatRupiah } from '@/lib/api';

interface CartSummaryCardProps {
  selectedCount: number;
  selectedQuantity: number;
  selectedSubtotal: number;
  selectedDiscountTotal: number;
  selectedGrandTotal: number;
  totalWeightGram: number;
  selectedItemIds?: number[];
  isLoading?: boolean;
}

export default function CartSummaryCard({
  selectedCount,
  selectedQuantity,
  selectedSubtotal,
  selectedDiscountTotal,
  selectedGrandTotal,
  totalWeightGram,
  selectedItemIds = [],
  isLoading = false,
}: CartSummaryCardProps) {
  const router = useRouter();

  const handleProceedCheckout = () => {
    if (selectedCount === 0) return;
    try {
      sessionStorage.setItem('masga_checkout_item_ids', JSON.stringify(selectedItemIds));
    } catch {
      // Ignore sessionStorage error
    }
    const query = selectedItemIds.length > 0 ? `?items=${selectedItemIds.join(',')}` : '';
    router.push(`/checkout${query}`);
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 shadow-sm sticky top-28 space-y-5">
      <div className="border-b border-[#E2E8F0] pb-4">
        <h3 className="text-base font-black text-[#0F172A] flex items-center gap-2">
          <ShoppingCart className="w-4 h-4 text-[#1677FF]" />
          <span>Ringkasan Belanja</span>
        </h3>
      </div>

      {/* Item & Price breakdown */}
      <div className="space-y-3 text-xs">
        <div className="flex items-center justify-between text-[#64748B]">
          <span>Total Item Terpilih</span>
          <span className="font-semibold text-[#0F172A]">
            {selectedCount} barang ({selectedQuantity} pcs)
          </span>
        </div>

        <div className="flex items-center justify-between text-[#64748B]">
          <span>Estimasi Berat Paket</span>
          <span className="font-semibold text-[#0F172A] flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-[#1677FF]" />
            ~{totalWeightGram} gram
          </span>
        </div>

        <div className="flex items-center justify-between text-[#64748B]">
  <span>Harga Sebelum Diskon</span>
  <span className="font-bold text-[#0F172A]">
    {formatRupiah(selectedSubtotal)}
  </span>
</div>

{selectedDiscountTotal > 0 && (
  <div className="flex items-center justify-between text-emerald-600">
    <span>Diskon Otomatis</span>
    <span className="font-bold">
      -{formatRupiah(selectedDiscountTotal)}
    </span>
  </div>
)}

        {/* Info box regarding shipping & discount */}
        <div className="p-3 rounded-2xl bg-[#F0F7FF] border border-[#C5E8FF] text-[11px] text-[#1677FF] flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
          Ongkos kirim akan dihitung pada tahap checkout sesuai alamat pengiriman Anda.
          </span>
        </div>
      </div>

      {/* Total Payment Highlight */}
      <div className="pt-4 border-t border-[#E2E8F0]">
        <div className="flex items-baseline justify-between">
          <span className="text-xs font-bold text-[#64748B]">Total Belanja:</span>
          <div className="text-right">
            <span className="text-xl sm:text-2xl font-black text-[#1677FF] tracking-tight">
            {formatRupiah(selectedGrandTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* CTA Buttons */}
      <div className="space-y-2.5 pt-1">
        <Button
          type="button"
          fullWidth
          size="lg"
          onClick={handleProceedCheckout}
          disabled={selectedCount === 0 || isLoading}
          rightIcon={<ArrowRight className="w-4 h-4" />}
          className="rounded-full shadow-lg shadow-[#1677FF]/25 font-bold text-xs sm:text-sm py-3.5"
        >
          {selectedCount > 0
            ? `Lanjut ke Checkout (${selectedCount})`
            : 'Pilih Produk untuk Checkout'}
        </Button>

        <Link href="/#katalog" className="block w-full">
          <Button
            type="button"
            variant="ghost"
            fullWidth
            size="md"
            className="rounded-full text-xs font-semibold text-[#64748B] hover:text-[#1677FF]"
          >
            Lanjut Belanja Stiker
          </Button>
        </Link>
      </div>

      {/* Trust Badges */}
      <div className="pt-4 border-t border-[#E2E8F0] space-y-2 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>Garansi cetak rapi & bahan tahan air</span>
        </div>
        <div className="flex items-center gap-2">
          <Truck className="w-3.5 h-3.5 text-[#1677FF] shrink-0" />
          <span>Pengiriman aman dengan kardus kaku</span>
        </div>
      </div>
    </div>
  );
}

