'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, RefreshCw, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CartItem } from '@/types/cart';
import CartItemList from '@/features/cart/components/CartItemList';
import CartSummaryCard from '@/features/cart/components/CartSummaryCard';
import CartEmptyState from '@/features/cart/components/CartEmptyState';
import DeleteConfirmModal from '@/features/cart/components/DeleteConfirmModal';
import Button from '@/components/ui/Button';
import { formatRupiah } from '@/lib/api';

export default function KeranjangPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    items,
    isLoading: cartLoading,
    error: cartError,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshCart,
  } = useCart();

  // Selection state using unselected IDs to avoid cascading renders in effects
  const [unselectedItemIds, setUnselectedItemIds] = useState<number[]>([]);
  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);

  // Modal dialog states
  const [itemToDelete, setItemToDelete] = useState<CartItem | null>(null);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Feedback Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Compute selected IDs derived from items & unselected IDs
  const selectedItemIds = useMemo(() => {
    return items.map((i) => i.id).filter((id) => !unselectedItemIds.includes(id));
  }, [items, unselectedItemIds]);

  // Toggle selection for all items
  const handleToggleSelectAll = () => {
    if (selectedItemIds.length === items.length) {
      setUnselectedItemIds(items.map((i) => i.id));
    } else {
      setUnselectedItemIds([]);
    }
  };

  // Toggle selection for an individual item
  const handleToggleSelectItem = (id: number) => {
    setUnselectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
    );
  };

  // Handle quantity changes
  const handleUpdateQty = async (id: number, newQty: number) => {
    setUpdatingItemId(id);
    const success = await updateQuantity(id, newQty);
    setUpdatingItemId(null);

    if (!success) {
      showToast('Gagal memperbarui jumlah item.');
    }
  };

  // Confirm and execute single item deletion
  const handleConfirmDeleteItem = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);

    const success = await removeFromCart(itemToDelete.id);
    setIsDeleting(false);
    setItemToDelete(null);

    if (success) {
      showToast('Item berhasil dihapus dari keranjang.');
    } else {
      showToast('Gagal menghapus item dari keranjang.');
    }
  };

  // Confirm and execute clear cart
  const handleConfirmClearCart = async () => {
    setIsDeleting(true);
    const success = await clearCart();
    setIsDeleting(false);
    setIsClearModalOpen(false);

    if (success) {
      showToast('Seluruh item di keranjang berhasil dikosongkan.');
    } else {
      showToast('Gagal mengosongkan keranjang.');
    }
  };

  // Filter selected items and calculate metrics
  const selectedItems = useMemo(
    () => items.filter((item) => selectedItemIds.includes(item.id)),
    [items, selectedItemIds]
  );

  const selectedCount = selectedItems.length;

  const selectedQuantity = useMemo(
    () => selectedItems.reduce((acc, curr) => acc + (curr.quantity || 0), 0),
    [selectedItems]
  );

  // Total harga sebelum diskon
  const selectedSubtotal = useMemo(
    () =>
      selectedItems.reduce((acc, curr) => {
        const unitPrice =
          curr.unit_price ??
          (curr.variant?.price !== undefined ? Number(curr.variant.price) : 0);
  
        const originalSubtotal =
          curr.pricing?.original_subtotal ??
          unitPrice * (curr.quantity || 0);
  
        return acc + originalSubtotal;
      }, 0),
    [selectedItems]
  );

// Total potongan diskon
const selectedDiscountTotal = useMemo(
  () =>
    selectedItems.reduce(
      (acc, curr) => acc + (curr.pricing?.discount_amount ?? 0),
      0
    ),
  [selectedItems]
);

// Total harga setelah diskon
const selectedGrandTotal = useMemo(
  () =>
    selectedItems.reduce((acc, curr) => {
      const unitPrice =
        curr.unit_price ??
        (curr.variant?.price !== undefined ? Number(curr.variant.price) : 0);

      const finalSubtotal =
        curr.pricing?.final_subtotal ?? unitPrice * (curr.quantity || 0);

      return acc + finalSubtotal;
    }, 0),
  [selectedItems]
);
const totalWeightGram = useMemo(
  () =>
    selectedItems.reduce((acc, curr) => {
      const weight = curr.variant?.weight_gram
        ? Number(curr.variant.weight_gram)
        : 2;

      return acc + weight * (curr.quantity || 0);
    }, 0),
  [selectedItems]
);

  const isCartEmpty = !cartLoading && items.length === 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 sm:pb-16 pt-4 sm:pt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. TOP-LEFT BACK BUTTON & BREADCRUMBS */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6 text-xs">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 font-semibold text-[#0F172A] shadow-2xs transition-colors hover:border-[#9ED9FF] hover:bg-[#EAF4FF] hover:text-[#1677FF]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kembali ke Beranda</span>
            <span className="sm:hidden">Kembali</span>
          </Link>
          <nav className="flex items-center gap-1.5 font-medium text-[#64748B]">
            <Link href="/" className="hover:text-[#1677FF] transition-colors">
              Beranda
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span className="font-semibold text-[#0F172A]">Keranjang Belanja</span>
          </nav>
        </div>

        {/* 2. PAGE HEADER TITLE */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Keranjang Belanja
              </h1>
              {items.length > 0 && (
                <span className="px-3 py-1 rounded-full bg-[#1677FF] text-white text-xs font-bold shadow-xs">
                  {items.length} Produk
                </span>
              )}
            </div>
            <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
              Periksa varian stiker, ukuran, dan file cetak Anda sebelum melanjutkan ke checkout.
            </p>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => refreshCart()}
                disabled={cartLoading}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#1677FF] bg-[#EAF4FF] hover:bg-[#C5E8FF]/60 rounded-full transition-colors cursor-pointer"
                aria-label="Segarkan keranjang"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${cartLoading ? 'animate-spin' : ''}`} />
                <span>Segarkan</span>
              </button>
            </div>
          )}
        </div>

        {/* Guest Warning Banner if unauthenticated */}
        {!authLoading && !isAuthenticated && (
          <div className="mb-6 p-4 rounded-3xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
              <span>
                Anda sedang melihat keranjang sebagai tamu. Masuk sekarang agar item keranjang Anda tersimpan secara aman di akun Anda.
              </span>
            </div>
            <Link href="/login?redirect=/keranjang">
              <Button size="sm" variant="outline" className="rounded-full text-xs font-bold shrink-0">
                Masuk Sekarang
              </Button>
            </Link>
          </div>
        )}

        {/* Backend Error Banner */}
        {cartError && (
          <div className="mb-6 p-4 rounded-3xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <span>{cartError}</span>
          </div>
        )}

        {/* 3. MAIN CONTENT: EMPTY STATE OR ITEMS LIST & SUMMARY */}
        {isCartEmpty ? (
          <CartEmptyState />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-8">
              <CartItemList
                items={items}
                selectedItemIds={selectedItemIds}
                updatingItemId={updatingItemId}
                onToggleSelectAll={handleToggleSelectAll}
                onToggleSelectItem={handleToggleSelectItem}
                onUpdateQty={handleUpdateQty}
                onDeleteItem={(item) => setItemToDelete(item)}
                onClearCartRequest={() => setIsClearModalOpen(true)}
              />
            </div>

            {/* Right Column: Order Summary (Desktop) */}
            <div className="lg:col-span-4 hidden lg:block">
            <CartSummaryCard
  selectedCount={selectedCount}
  selectedQuantity={selectedQuantity}
  selectedSubtotal={selectedSubtotal}
  selectedDiscountTotal={selectedDiscountTotal}
  selectedGrandTotal={selectedGrandTotal}
  totalWeightGram={totalWeightGram}
  selectedItemIds={selectedItemIds}
  isLoading={cartLoading}
/>
            </div>
          </div>
        )}

        {/* 4. MOBILE BOTTOM STICKY CHECKOUT BAR */}
        {!isCartEmpty && (
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] p-4 shadow-xl">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-[#64748B] block font-medium">
                  Total ({selectedCount} item):
                </span>
                <span className="text-base sm:text-lg font-black text-[#1677FF]">
                {formatRupiah(selectedGrandTotal)}
                </span>
              </div>

              <Button
                type="button"
                size="md"
                onClick={() => {
                  try {
                    sessionStorage.setItem('masga_checkout_item_ids', JSON.stringify(selectedItemIds));
                  } catch {
                    // Ignore storage error
                  }
                  const query = selectedItemIds.length > 0 ? `?items=${selectedItemIds.join(',')}` : '';
                  router.push(`/checkout${query}`);
                }}
                disabled={selectedCount === 0 || cartLoading}
                className="rounded-full shadow-md shadow-[#1677FF]/25 font-bold text-xs px-6 py-3"
              >
                Checkout ({selectedCount})
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 5. MODAL: DELETE SINGLE ITEM CONFIRMATION */}
      <DeleteConfirmModal
        isOpen={itemToDelete !== null}
        title="Hapus Produk dari Keranjang?"
        message="Apakah Anda yakin ingin menghapus produk ini? Item yang dihapus harus dipilih kembali dari katalog jika ingin memesan ulang."
        itemName={
          itemToDelete?.variant?.product?.name ||
          itemToDelete?.product_name ||
          `Varian #${itemToDelete?.variant_id}`
        }
        isLoading={isDeleting}
        onConfirm={handleConfirmDeleteItem}
        onClose={() => setItemToDelete(null)}
      />

      {/* 6. MODAL: CLEAR ENTIRE CART CONFIRMATION */}
      <DeleteConfirmModal
        isOpen={isClearModalOpen}
        isClearingAll
        title="Kosongkan Keranjang Belanja?"
        message="Tindakan ini akan menghapus seluruh stiker yang ada di dalam keranjang belanja Anda saat ini. Tindakan ini tidak dapat dibatalkan."
        isLoading={isDeleting}
        onConfirm={handleConfirmClearCart}
        onClose={() => setIsClearModalOpen(false)}
      />

      {/* 7. TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-20 lg:bottom-6 right-6 z-50 p-4 rounded-2xl bg-[#0F172A] text-white text-xs font-semibold flex items-center gap-2.5 shadow-2xl animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
