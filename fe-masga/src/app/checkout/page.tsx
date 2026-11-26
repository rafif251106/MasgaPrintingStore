'use client';

import React, { useState, useEffect, useCallback, useRef, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ShoppingBag, ShieldCheck, AlertCircle, Loader2, MapPin, CalendarClock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { storeHolidayService } from '@/services/storeHolidayService';
import type { StoreHolidayStatus } from '@/types/storeHoliday';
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
import { AddressSection } from '@/features/checkout/components/AddressSection';
import { ShippingSection } from '@/features/checkout/components/ShippingSection';
import { OrderNoteSection } from '@/features/checkout/components/OrderNoteSection';
import { PaymentMethodSection } from '@/features/checkout/components/PaymentMethodSection';
import { CheckoutItemsReview } from '@/features/checkout/components/CheckoutItemsReview';
import { CheckoutSummaryCard } from '@/features/checkout/components/CheckoutSummaryCard';
import { OrderSuccessModal } from '@/features/checkout/components/OrderSuccessModal';
import { request } from '@/services/apiClient';

const ORIGIN_CITY = 'Bandung';
const ORIGIN_POSTAL_CODE = '40135';

interface CheckoutAddressData {
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
  city: string;
  province: string;
  district: string;
  postal_code: string;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token, isAuthenticated, isLoading: authLoading } = useAuth();
  const { items, refreshCart, isLoading: cartLoading } = useCart();

  // Selected item IDs derived from URL params or sessionStorage
  const selectedIds = useMemo(() => {
    const fromParam = searchParams.get('items');
    if (fromParam) {
      const parsed = fromParam.split(',').map(Number).filter((n) => !isNaN(n) && n > 0);
      if (parsed.length > 0) {
        return parsed;
      }
    }
    if (typeof window !== 'undefined') {
      try {
        const saved = sessionStorage.getItem('masga_checkout_item_ids');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch {
        // Ignore sessionStorage error
      }
    }
    return [];
  }, [searchParams]);

  // Filter items to checkout based on selection
  const checkoutItems = useMemo(() => {
    if (selectedIds.length > 0) {
      const matched = items.filter((item) => selectedIds.includes(item.id));
      if (matched.length > 0) return matched;
    }
    return items;
  }, [items, selectedIds]);

  const checkoutWeightGram = useMemo(
    () =>
      checkoutItems.reduce((acc, curr) => {
        const weight = curr.variant?.weight_gram
          ? Number(curr.variant.weight_gram)
          : 2;
        return acc + weight * (curr.quantity || 0);
      }, 0),
    [checkoutItems]
  );

  const checkoutSubtotal = useMemo(() => {
    if (checkoutItems.every((item) => item.pricing)) {
      return checkoutItems.reduce(
        (total, item) => total + (item.pricing?.final_subtotal ?? 0),
        0
      );
    }
    return checkoutItems.reduce((total, item) => {
      const unitPrice =
        item.unit_price ??
        (item.variant?.price !== undefined ? Number(item.variant.price) : 0);
      return total + unitPrice * (item.quantity || 0);
    }, 0);
  }, [checkoutItems]);

  // Address State
  const [addressData, setAddressData] = useState<CheckoutAddressData>({
    recipient_name: '',
    recipient_phone: '',
    shipping_address: '',
    city: '',
    province: '',
    district: '',
    postal_code: '',
  });
  const [savedAddresses, setSavedAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [isAddressLoading, setIsAddressLoading] = useState(true);
  const [addressLoadError, setAddressLoadError] = useState(false);

  // Shipping & Courier State
  const [selectedCourier, setSelectedCourier] = useState<ShippingCourier>('jne');
  const [checkoutConfig, setCheckoutConfig] = useState<{ origin_city: string; origin_postal_code: string; store_address?: string | null; enabled_couriers: string[]; enabled_payment_methods: string[]; enabled_payment_banks: string[] }>({ origin_city: ORIGIN_CITY, origin_postal_code: ORIGIN_POSTAL_CODE, store_address: null, enabled_couriers: ['jne','pos','anteraja','sicepat','jnt'], enabled_payment_methods: ['qris','va'], enabled_payment_banks: ['bca','bni','mandiri','bri'] });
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
  const [storeHoliday, setStoreHoliday] = useState<StoreHolidayStatus | null>(null);

  useEffect(() => {
    let active = true;
    void storeHolidayService.getPublicStatus().then((res) => {
      if (active && res.success && res.data) {
        setStoreHoliday(res.data);
      }
    });
    void request<{ data: typeof checkoutConfig }>('/store/checkout-config').then((response) => {
      if (!active || !response.success || !response.data?.data) return;
      const config = response.data.data;
      setCheckoutConfig(config);
      if (config.enabled_couriers.length) setSelectedCourier(config.enabled_couriers[0] as ShippingCourier);
      if (config.enabled_payment_methods.length) setPaymentMethod(config.enabled_payment_methods[0] as PaymentMethod);
      if (config.enabled_payment_banks.length) setPaymentBank(config.enabled_payment_banks[0] as PaymentBank);
    });
    return () => { active = false; };
  }, []);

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
          setAddressData({
            recipient_name: defaultAddr.recipient_name,
            recipient_phone: defaultAddr.phone,
            shipping_address: defaultAddr.full_address,
            city: defaultAddr.city,
            province: defaultAddr.province,
            district: defaultAddr.district,
            postal_code: defaultAddr.postal_code,
          });
        }
        setAddressLoadError(false);
      })
      .catch((err) => {
        console.warn('Gagal memuat alamat:', err);
        if (mounted) setAddressLoadError(true);
      })
      .finally(() => {
        if (mounted) setIsAddressLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [token]);

  // 3. Handle Saved Address Selection
  const handleSelectSavedAddress = (addr: CustomerAddress) => {
    setSelectedAddressId(addr.id);
    setAddressData({
      recipient_name: addr.recipient_name,
      recipient_phone: addr.phone,
      shipping_address: addr.full_address,
      city: addr.city,
      province: addr.province,
      district: addr.district,
      postal_code: addr.postal_code,
    });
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

    const safeWeight = Math.max(1, checkoutWeightGram || 100);

    const res = await checkoutService.calculateShippingCost(
      {
        origin_city: checkoutConfig.origin_city,
        origin_postal_code: checkoutConfig.origin_postal_code,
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
  }, [addressData, selectedCourier, selectedService, checkoutWeightGram, token]);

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

  const quoteMatchesSelection = Boolean(
    calculationResult
      && calculationResult.courier === selectedCourier
      && calculationResult.service.toLowerCase() === selectedService.toLowerCase()
      && calculationResult.destination_city.toLowerCase() === addressData.city.trim().toLowerCase()
      && calculationResult.destination_postal_code === addressData.postal_code.trim()
      && calculationResult.weight_gram === Math.max(1, checkoutWeightGram || 100)
  );
  const currentCalculation = quoteMatchesSelection ? calculationResult : null;

  // 7. Order Submission
  const handleCreateOrder = async () => {
    if (!selectedAddressId || !savedAddresses.some((address) => address.id === selectedAddressId)) {
      setSubmitError('Pilih alamat pengiriman yang tersimpan di profil Anda terlebih dahulu.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (checkoutItems.length === 0) {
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
      address_id: selectedAddressId,
      item_ids: checkoutItems.map((item) => item.id),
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
      // Clean up checkout storage
      try {
        sessionStorage.removeItem('masga_checkout_item_ids');
      } catch {
        // Ignore
      }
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

  if (isAddressLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mb-3" />
        <p className="text-sm font-medium text-slate-600">Memuat alamat pengiriman...</p>
      </div>
    );
  }

  if (addressLoadError || savedAddresses.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center max-w-lg mx-auto">
        <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 mb-4"><MapPin className="w-8 h-8" /></div>
        <h2 className="text-xl font-bold text-slate-900">{addressLoadError ? 'Alamat belum dapat dimuat' : 'Tambahkan alamat pengiriman dulu'}</h2>
        <p className="text-sm text-slate-500 mt-2 mb-6">
          {addressLoadError
            ? 'Kami belum bisa mengambil alamat dari profil Anda. Coba lagi atau buka profil untuk memeriksa alamat.'
            : 'Checkout menggunakan alamat tersimpan agar Anda tidak perlu mengisi alamat berulang kali. Tambahkan alamat dan atur alamat utama di profil terlebih dahulu.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/profil" className="inline-flex items-center gap-2 py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md transition">Buka Profil & Alamat</Link>
          {addressLoadError && <button type="button" onClick={() => window.location.reload()} className="py-3 px-5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm">Coba lagi</button>}
        </div>
      </div>
    );
  }

  // Empty Cart State
  if (checkoutItems.length === 0 && !orderResult) {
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

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 lg:pb-16 pt-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Navigation Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 mb-6">
          <Link
            href="/keranjang"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-900 shadow-2xs hover:bg-indigo-50 hover:text-indigo-600 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kembali ke Keranjang</span>
            <span className="sm:hidden">Kembali</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">Checkout Pesanan</span>
        </div>

        {/* Store Holiday Guard Banner */}
        {storeHoliday?.is_holiday && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-amber-900">
            <CalendarClock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold block">Toko Sedang Libur Sementara</span>
              <p className="mt-0.5">
                {storeHoliday.effective_message ||
                  storeHoliday.holiday_message ||
                  'Checkout pesanan baru sedang ditutup sementara hingga toko buka kembali. Item di keranjang Anda tetap tersimpan.'}
              </p>
            </div>
          </div>
        )}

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
              addresses={savedAddresses}
              selectedAddressId={selectedAddressId}
              onSelectAddress={handleSelectSavedAddress}
            />

            {/* 2. Opsi & Ongkos Kirim (PPL-08B) */}
            <ShippingSection
              selectedCourier={selectedCourier}
              selectedService={selectedService}
              onSelectCourier={setSelectedCourier}
              onSelectService={setSelectedService}
              weightGram={checkoutWeightGram}
              destinationCity={addressData.city}
              calculationResult={currentCalculation}
              isCalculating={isCalculatingShipping}
              error={shippingError}
              enabledCouriers={checkoutConfig.enabled_couriers}
              originLabel={`${checkoutConfig.store_address ? `${checkoutConfig.store_address}, ` : ''}${checkoutConfig.origin_city} (${checkoutConfig.origin_postal_code})`}
            />

            {/* 3. Catatan Pesanan Khusus Percetakan (PPL-08A) */}
            <OrderNoteSection
              note={orderNote}
              onChange={setOrderNote}
              maxLength={500}
            />

            {/* 4. Rincian Produk Item Terpilih */}
            <CheckoutItemsReview items={checkoutItems} />

            {/* 5. Metode Pembayaran */}
            <PaymentMethodSection
              method={paymentMethod}
              bank={paymentBank}
              amount={checkoutSubtotal + shippingCost}
              onSelectMethod={setPaymentMethod}
              onSelectBank={setPaymentBank}
              enabledMethods={checkoutConfig.enabled_payment_methods}
              enabledBanks={checkoutConfig.enabled_payment_banks}
            />
          </div>

          {/* Right Summary Column (Desktop) */}
          <div className="lg:col-span-4">
            <CheckoutSummaryCard
              subtotal={checkoutSubtotal}
              shippingCost={shippingCost}
              totalWeightGram={checkoutWeightGram}
              itemCount={checkoutItems.length}
              isLoading={isSubmitting}
              onCheckout={handleCreateOrder}
              disabled={Boolean(storeHoliday?.is_holiday) || isCalculatingShipping || !quoteMatchesSelection || !selectedAddressId}
            />
          </div>
        </div>
      </div>

      {/* Mobile Fixed Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 z-40 shadow-lg">
        <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
          <div>
            <span className="text-[11px] text-slate-500 block">Total Tagihan ({checkoutItems.length} item):</span>
            <span className="text-base font-black text-indigo-600 block">
              Rp {(checkoutSubtotal + shippingCost).toLocaleString('id-ID')}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCreateOrder}
            disabled={Boolean(storeHoliday?.is_holiday) || isSubmitting || isCalculatingShipping || !quoteMatchesSelection || !selectedAddressId}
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

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mb-3" />
          <p className="text-sm font-medium text-slate-600">Menyiapkan halaman checkout pesanan...</p>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
