'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShoppingBag, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { addressService } from '@/features/account/services/addressService';
import type { CustomerAddress } from '@/features/account/types/account';
import { checkoutService } from '@/services/checkoutService';
import type {
  ShippingCourier,
  PaymentMethod,
  PaymentBank,
  ShippingCalculationResult,
  CheckoutOrderResult,
  StoreCheckoutPayload,
} from '@/types/checkout';
import { AddressSection, AddressFormData } from '@/features/checkout/components/AddressSection';
import { ShippingSection } from '@/features/checkout/components/ShippingSection';
import { OrderNoteSection } from '@/features/checkout/components/OrderNoteSection';
import { PaymentMethodSection } from '@/features/checkout/components/PaymentMethodSection';
import { CheckoutItemsReview } from '@/features/checkout/components/CheckoutItemsReview';
import { CheckoutSummaryCard } from '@/features/checkout/components/CheckoutSummaryCard';
import { OrderSuccessModal } from '@/features/checkout/components/OrderSuccessModal';

const ORIGIN_CITY = 'Bandung';
const ORIGIN_POSTAL_CODE = '40135';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, token, isAuthenticated, isLoading: authLoading } = useAuth();
  const { items, totalPrice, totalWeightGram, refreshCart, isLoading: cartLoading } = useCart();

  // Address State
  const [addressData, setAddressData] = useState<AddressFormData>({
    recipient_name: '',
    recipient_phone: '',
    shipping_address: '',
    city: '',
    province: '',
    district: '',
    postal_code: '',
  });
  const [addressErrors, setAddressErrors] = useState<Partial<Record<keyof AddressFormData, string>>>({});
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [isManualAddressMode, setIsManualAddressMode] = useState<boolean>(false);

  // Shipping & Courier State
  const [selectedCourier, setSelectedCourier] = useState<ShippingCourier>('jne');
  const [selectedService, setSelectedService] = useState<string>('REG');
  const [calculationResult, setCalculationResult] = useState<ShippingCalculationResult | null>(null);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState<boolean>(false);
  const [shippingError, setShippingError] = useState<string | null>(null);

  // Order Note State (PPL-08A)
  const [orderNote, setOrderNote] = useState<string>('');

  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');
  const [paymentBank, setPaymentBank] = useState<PaymentBank>('bca');

  // Submit & Order State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [orderResult, setOrderResult] = useState<CheckoutOrderResult | null>(null);

  // Debounce ref for shipping calculation
  const calcTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const shippingRequestRef = useRef(0);

  // 1. Auth Guard & Initial User Information
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login?redirect=/checkout');
    }
  }, [authLoading, isAuthenticated, router]);

  // 2. Fetch Saved Addresses
  useEffect(() => {
    if (!token) return;

    let mounted = true;
    addressService
      .list(token)
      .then((addrs) => {
        if (!mounted) return;
        setSavedAddresses(addrs);

        // Pre-select default address or first address
        if (addrs.length > 0) {
          const defaultAddr = addrs.find((a) => a.is_default) || addrs[0];
          setSelectedAddressId(defaultAddr.id);
          setIsManualAddressMode(true);
          setAddressData({
            recipient_name: defaultAddr.recipient_name,
            recipient_phone: defaultAddr.phone,
            shipping_address: defaultAddr.full_address,
            city: defaultAddr.city,
            province: defaultAddr.province,
            district: defaultAddr.district,
            postal_code: defaultAddr.postal_code,
          });
        } else if (user) {
          // Pre-populate recipient name and phone from profile if no address saved
          setAddressData((prev) => ({
            ...prev,
            recipient_name: user.name || prev.recipient_name,
            recipient_phone: user.phone || prev.recipient_phone,
          }));
          setIsManualAddressMode(true);
        }
      })
      .catch((err) => {
        console.warn('Gagal memuat alamat:', err);
        setIsManualAddressMode(true);
      });

    return () => {
      mounted = false;
    };
  }, [token, user]);

  // 3. Handle Saved Address Selection
  const handleSelectSavedAddress = (addr: CustomerAddress) => {
    setSelectedAddressId(addr.id);
    setIsManualAddressMode(false);
    setAddressData({
      recipient_name: addr.recipient_name,
      recipient_phone: addr.phone,
      shipping_address: addr.full_address,
      city: addr.city,
      province: addr.province,
      district: addr.district,
      postal_code: addr.postal_code,
    });
    setAddressErrors({});
  };

  // 4. Handle Address Field Change
  const handleAddressChange = (field: keyof AddressFormData, value: string) => {
    setAddressData((prev) => ({ ...prev, [field]: value }));
    if (addressErrors[field]) {
      setAddressErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // 5. Automatic Shipping Cost Calculation (PPL-08B)
  const calculateShipping = useCallback(async () => {
    const requestId = ++shippingRequestRef.current;
    const { city, postal_code } = addressData;
    if (!city.trim() || postal_code.trim().length !== 5) {
      setCalculationResult(null);
      setShippingError(null);
      setIsCalculatingShipping(false);
      return;
    }

    setIsCalculatingShipping(true);
    setShippingError(null);
    setCalculationResult(null);

    const safeWeight = Math.max(1, totalWeightGram || 100);

    const res = await checkoutService.calculateShippingCost(
      {
        origin_city: ORIGIN_CITY,
        origin_postal_code: ORIGIN_POSTAL_CODE,
        destination_city: city.trim(),
        destination_postal_code: postal_code.trim(),
        weight_gram: safeWeight,
        courier: selectedCourier,
        service: selectedService,
      },
      token
    );

    if (requestId !== shippingRequestRef.current) return;
    setIsCalculatingShipping(false);

    if (res.success && res.data) {
      setCalculationResult(res.data);
    } else {
      setShippingError(res.error || 'Gagal menghitung estimasi ongkos kirim.');
    }
  }, [addressData, selectedCourier, selectedService, totalWeightGram, token]);

  // Debounced auto-recalculate shipping when address, courier, or service changes
  useEffect(() => {
    if (calcTimeoutRef.current) {
      clearTimeout(calcTimeoutRef.current);
    }

    calcTimeoutRef.current = setTimeout(() => {
      calculateShipping();
    }, 400);

    return () => {
      if (calcTimeoutRef.current) {
        clearTimeout(calcTimeoutRef.current);
      }
    };
  }, [calculateShipping]);

  // 6. Address Validation Function
  const validateForm = (): boolean => {
    const errors: Partial<Record<keyof AddressFormData, string>> = {};
    const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;
    const postalRegex = /^[0-9]{5}$/;

    if (!addressData.recipient_name.trim()) {
      errors.recipient_name = 'Nama penerima wajib diisi.';
    }
    if (!addressData.recipient_phone.trim()) {
      errors.recipient_phone = 'Nomor telepon penerima wajib diisi.';
    } else if (!phoneRegex.test(addressData.recipient_phone.trim())) {
      errors.recipient_phone = 'Format nomor HP tidak valid (gunakan 08xx atau +628xx).';
    }
    if (!addressData.shipping_address.trim()) {
      errors.shipping_address = 'Alamat lengkap pengiriman wajib diisi.';
    }
    if (!addressData.province.trim()) {
      errors.province = 'Provinsi wajib diisi.';
    }
    if (!addressData.city.trim()) {
      errors.city = 'Kota tujuan pengiriman wajib diisi.';
    }
    if (!addressData.postal_code.trim()) {
      errors.postal_code = 'Kode pos wajib diisi.';
    } else if (!postalRegex.test(addressData.postal_code.trim())) {
      errors.postal_code = 'Kode pos harus 5 digit angka.';
    }

    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const quoteMatchesSelection = Boolean(
    calculationResult
      && calculationResult.courier === selectedCourier
      && calculationResult.service.toLowerCase() === selectedService.toLowerCase()
      && calculationResult.destination_city.toLowerCase() === addressData.city.trim().toLowerCase()
      && calculationResult.destination_postal_code === addressData.postal_code.trim()
      && calculationResult.weight_gram === Math.max(1, totalWeightGram || 100)
  );
  const currentCalculation = quoteMatchesSelection ? calculationResult : null;

  // 7. Order Submission
  const handleCreateOrder = async () => {
    if (!validateForm()) {
      setSubmitError('Mohon lengkapi seluruh kolom alamat pengiriman yang wajib diisi.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (items.length === 0) {
      setSubmitError('Keranjang belanja kosong. Silakan pilih stiker terlebih dahulu.');
      return;
    }

    if (!quoteMatchesSelection) {
      setSubmitError('Tunggu sampai ongkos kirim berhasil dihitung untuk alamat dan layanan yang dipilih.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const payload: StoreCheckoutPayload = {
      recipient_name: addressData.recipient_name.trim(),
      recipient_phone: addressData.recipient_phone.trim(),
      shipping_address: addressData.shipping_address.trim(),
      city: addressData.city.trim(),
      province: addressData.province.trim(),
      postal_code: addressData.postal_code.trim(),
      courier: selectedCourier,
      service: selectedService,
      note: orderNote.trim() || null,
      payment_method: paymentMethod,
      payment_bank: paymentMethod === 'va' ? paymentBank : null,
    };

    const res = await checkoutService.createOrder(payload, token);

    setIsSubmitting(false);

    if (res.success && res.data) {
      setOrderResult(res.data);
      // Synchronize / clear cart
      await refreshCart();
    } else {
      setSubmitError(res.error || 'Gagal memproses pesanan. Silakan periksa kembali formulir Anda.');
    }
  };

  // Loading States
  if (authLoading || cartLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mb-3" />
        <p className="text-sm font-medium text-slate-600">Menyiapkan halaman checkout pesanan...</p>
      </div>
    );
  }

  // Empty Cart State
  if (items.length === 0 && !orderResult) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Keranjang Belanja Kosong</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Belum ada produk stiker yang dipilih untuk checkout. Silakan pilih template atau unggah desain custom Anda.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Lihat Katalog Produk
        </Link>
      </div>
    );
  }

  const shippingCost = currentCalculation?.estimated_cost ?? 0;

const checkoutSubtotal = items.every((item) => item.pricing)
  ? items.reduce(
      (total, item) => total + (item.pricing?.final_subtotal ?? 0),
      0
    )
  : totalPrice;

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 lg:pb-16 pt-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
          <Link href="/keranjang" className="hover:text-indigo-600 flex items-center gap-1 transition">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Keranjang</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">Checkout Pesanan</span>
        </div>

        {/* Global Submit Error Banner */}
        {submitError && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-800 animate-shake">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold block">Gagal Memproses Pesanan:</span>
              <p className="mt-0.5">{submitError}</p>
            </div>
          </div>
        )}

        {/* Page Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Checkout Form Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Alamat Pengiriman */}
            <AddressSection
              addressData={addressData}
              onChange={handleAddressChange}
              errors={addressErrors}
              savedAddresses={savedAddresses}
              selectedSavedAddressId={selectedAddressId}
              onSelectSavedAddress={handleSelectSavedAddress}
              isManualMode={isManualAddressMode}
              onSetManualMode={setIsManualAddressMode}
            />

            {/* 2. Opsi & Ongkos Kirim (PPL-08B) */}
            <ShippingSection
              selectedCourier={selectedCourier}
              selectedService={selectedService}
              onSelectCourier={setSelectedCourier}
              onSelectService={setSelectedService}
              weightGram={totalWeightGram}
              destinationCity={addressData.city}
              calculationResult={currentCalculation}
              isCalculating={isCalculatingShipping}
              error={shippingError}
            />

            {/* 3. Catatan Pesanan Khusus Percetakan (PPL-08A) */}
            <OrderNoteSection
              note={orderNote}
              onChange={setOrderNote}
              maxLength={500}
            />

            {/* 4. Rincian Produk Item */}
            <CheckoutItemsReview items={items} />

            {/* 5. Metode Pembayaran */}
            <PaymentMethodSection
              method={paymentMethod}
              bank={paymentBank}
              onSelectMethod={setPaymentMethod}
              onSelectBank={setPaymentBank}
            />
          </div>

          {/* Right Summary Column (Desktop) */}
          <div className="lg:col-span-4">
          <CheckoutSummaryCard
  subtotal={checkoutSubtotal}
              shippingCost={shippingCost}
              totalWeightGram={totalWeightGram}
              itemCount={items.length}
              isLoading={isSubmitting}
              onCheckout={handleCreateOrder}
              disabled={isCalculatingShipping || !quoteMatchesSelection}
            />
          </div>
        </div>
      </div>

      {/* Mobile Fixed Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-40 shadow-lg">
        <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
          <div>
            <span className="text-[11px] text-slate-500 block">Total Tagihan:</span>
            <span className="text-base font-black text-indigo-600 block">
            Rp {(checkoutSubtotal + shippingCost).toLocaleString('id-ID')}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCreateOrder}
            disabled={isSubmitting || isCalculatingShipping || !quoteMatchesSelection}
            className="flex-1 max-w-[200px] py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Bayar Sekarang</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      <OrderSuccessModal
        orderResult={orderResult}
        onClose={() => setOrderResult(null)}
      />
    </div>
  );
}
