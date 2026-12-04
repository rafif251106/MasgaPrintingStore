<?php

namespace App\Http\Controllers;

use App\Http\Requests\CalculateShippingRequest;
use App\Http\Requests\StoreCheckoutRequest;
use App\Http\Requests\UpdateOrderNoteRequest;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusLog;
use App\Models\Payment;
use App\Models\ProductVariant;
use App\Models\Shipment;
use App\Models\StoreSetting;
use App\Services\DiscountService;
use App\Services\MidtransService;
use App\Services\RajaOngkirService;
use App\Services\StockAlertService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    protected MidtransService $midtrans;

    protected RajaOngkirService $rajaongkir;

    public function __construct(MidtransService $midtrans, RajaOngkirService $rajaongkir)
    {
        $this->midtrans = $midtrans;
        $this->rajaongkir = $rajaongkir;
    }

    /**
     * POST /api/checkout
     * Membuat pesanan dari keranjang dengan address_id yang dipilih dari GET /api/addresses.
     * Detail penerima dan tujuan pengiriman disalin dari alamat milik pengguna.
     */
    public function store(StoreCheckoutRequest $request): JsonResponse
    {
        // Proteksi Toko Libur: Jangan izinkan pembuatan pesanan saat toko libur
        $holidayService = app(\App\Services\StoreHolidayService::class);
        $holidayStatus = $holidayService->getHolidayStatus();

        if ($holidayStatus['is_holiday']) {
            return response()->json([
                'status'     => 'error',
                'error_code' => 'STORE_ON_HOLIDAY',
                'message'    => $holidayStatus['effective_message'] ?? 'Toko sedang libur sementara dan tidak menerima pesanan baru.',
                'data'       => [
                    'is_holiday'      => true,
                    'holiday_message' => $holidayStatus['holiday_message'],
                    'holiday_start'   => $holidayStatus['holiday_start'],
                    'holiday_end'     => $holidayStatus['holiday_end'],
                ],
            ], 422);
        }

        $user = $request->user();
        $validated = $request->validated();

        // Address ownership is validated by StoreCheckoutRequest. Use the
        // persisted profile values as the source of truth for the shipment.
        $address = $user->addresses()->findOrFail($validated['address_id']);
        $validated['recipient_name'] = $address->recipient_name;
        $validated['recipient_phone'] = $address->phone;
        $validated['shipping_address'] = $address->full_address;
        $validated['city'] = $address->city;
        $validated['province'] = $address->province;
        $validated['postal_code'] = $address->postal_code;

        $cart = $user->cart;

        if (! $cart || $cart->items()->count() === 0) {
            return response()->json([
                'status' => 'error',
                'message' => 'Keranjang belanja kosong. Tambah item sebelum checkout.',
            ], 422);
        }

        $selectedItemIds = ! empty($validated['item_ids']) ? (array) $validated['item_ids'] : null;

        if (! empty($selectedItemIds)) {
            $cartItems = $cart->items()->whereIn('id', $selectedItemIds)->with(['variant'])->get();
            if ($cartItems->isEmpty()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Item keranjang yang dipilih tidak ditemukan.',
                ], 422);
            }
        } else {
            $cartItems = $cart->items()->with(['variant'])->get();
        }

        $discountService = app(DiscountService::class);
        $cartCalculation = $discountService->calculateCart($cart, $selectedItemIds);
        $subtotal = $cartCalculation['subtotal'];
        $discountTotal = $cartCalculation['discount_total'];

        $totalWeight = 0;
        foreach ($cartItems as $item) {
            $variant = $item->variant;
            $totalWeight += (int) $variant->weight_gram * (int) $item->quantity;
        }

        // Tarif dihitung ulang di server dari berat aktual keranjang. Jangan
        // memakai nilai shipping_cost kiriman browser karena dapat diubah user.
        $storeSettings = StoreSetting::query()->first();
        $shippingQuote = $this->attemptRajaOngkir([
            'origin_city' => $storeSettings?->origin_city ?: 'Bandung',
            'destination_city' => $validated['city'],
            'weight_gram' => max(1, $totalWeight),
            'courier' => $validated['courier'],
            'service' => $validated['service'],
        ]);

        if ($shippingQuote['success']) {
            $shippingCost = (float) $shippingQuote['estimated_cost'];
            $validated['service'] = $shippingQuote['service'];
        } else {
            // Samakan fallback checkout dengan endpoint kalkulasi ongkir.
            $rates = [
                'jne' => [30000, 5000], 'pos' => [25000, 4000],
                'anteraja' => [28000, 4500], 'sicepat' => [35000, 6000], 'jnt' => [27000, 4200],
            ];
            [$base, $perKg] = $rates[$validated['courier']] ?? $rates['jne'];
            $shippingCost = ceil((($base + ($totalWeight / 1000 * $perKg)) *
                (strtolower($validated['city']) === 'bandung' ? 0.8 : 1)) / 100) * 100;
        }
        $grandTotal = max(
            0,
            round($subtotal - $discountTotal + $shippingCost, 2)
        );

        $setting = StoreSetting::first();
        $autoCancelHours = $setting?->auto_cancel_hours ?? 24;
        $expiresAt = Carbon::now()->addHours($autoCancelHours);

        $orderNumber = 'ORD-'.Carbon::now()->format('Ymd').'-'.Str::upper(Str::random(6));

        $paymentData = [];
        $paymentMethod = $validated['payment_method'];

        $order = DB::transaction(function () use (
            $user, $validated, $cartItems, $cartCalculation, $cart, $subtotal, $discountTotal, $shippingCost,
            $grandTotal, $orderNumber, $expiresAt, $totalWeight, &$paymentData, $paymentMethod, $selectedItemIds
        ): Order {
            $order = Order::create([
                'order_number' => $orderNumber,
                'user_id' => $user->id,
                'status' => 'belum_bayar',
                'is_processed' => false,
                'note' => $validated['note'] ?? null,
                'subtotal' => $subtotal,
                'discount_total' => $discountTotal,
                'shipping_cost' => $shippingCost,
                'grand_total' => $grandTotal,
                'expires_at' => $expiresAt,
                'inventory_deducted' => true,
            ]);

            foreach ($cartCalculation['items'] as $itemData) {
                $cartItem = $cartItems->firstWhere('id', $itemData['id']);
                $variant = $cartItem?->variant;
                $lockedVariant = $variant ? ProductVariant::query()->whereKey($variant->id)->lockForUpdate()->first() : null;
                $lockedVariant?->loadMissing('product');
                if (! $lockedVariant || ! $lockedVariant->is_active || ! $lockedVariant->product?->is_active || (int) $lockedVariant->stock < (int) $itemData['quantity']) {
                    throw ValidationException::withMessages([
                        'stock' => ['Stok salah satu varian tidak mencukupi. Perbarui keranjang sebelum melanjutkan.'],
                    ]);
                }
                $lockedVariant->decrement('stock', (int) $itemData['quantity']);
                app(StockAlertService::class)->generateIfNeeded($lockedVariant->fresh(), $lockedVariant->product);
                $variant = $lockedVariant;
                $pricing = $itemData['pricing'];
                OrderItem::create([
                    'order_id' => $order->id,
                    'variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'size_label' => $variant->size_label,
                    'design_type' => $itemData['design_type'],
                    'design_template_id' => $itemData['design_template_id'],
                    'design_file_id' => $itemData['design_file_id'],
                    'quantity' => $itemData['quantity'],
                    'unit_price' => $variant->price,
                    'unit_cost' => $variant->cost_price,
                    'discount_amount' => $pricing['discount_amount'],
                    'subtotal' => $pricing['final_subtotal'],
                ]);
            }

            Shipment::create([
                'order_id' => $order->id,
                'recipient_name' => $validated['recipient_name'],
                'recipient_phone' => $validated['recipient_phone'],
                'shipping_address' => $validated['shipping_address'],
                'city' => $validated['city'],
                'province' => $validated['province'],
                'postal_code' => $validated['postal_code'],
                'courier' => $validated['courier'],
                'service' => $validated['service'],
                'total_weight_gram' => $totalWeight,
                'package_length_cm' => 20,
                'package_width_cm' => 15,
                'package_height_cm' => 5,
            ]);

            // Buat transaksi Midtrans Core API langsung untuk qris atau va
            $midtransResult = null;
            if ($paymentMethod === 'qris' || $paymentMethod === 'va') {
                $selectedBank = $validated['payment_bank'] ?? 'bca';
                $coreParams = [
                    'transaction_details' => [
                        'order_id' => $orderNumber,
                        'gross_amount' => (int) $grandTotal,
                    ],
                    // Midtrans SDK recalculates gross_amount from item_details.
                    // Send discounted line totals and make their sum exactly
                    // match the order total to avoid gateway amount mismatch.
                    'item_details' => $this->buildMidtransItemDetails(
                        $cartCalculation['items'],
                        $grandTotal,
                        $shippingCost
                    ),
                    'customer_details' => [
                        'first_name' => $validated['recipient_name'],
                        'phone' => $validated['recipient_phone'],
                    ],
                    'custom_expiry' => [
                        'expiry_duration' => (int) ($setting?->auto_cancel_hours ?? 24),
                        'unit' => 'hour',
                    ],
                ];

                if ($paymentMethod === 'qris') {
                    $coreParams['payment_type'] = 'qris';
                } elseif ($selectedBank === 'mandiri') {
                    $coreParams['payment_type'] = 'echannel';
                    $coreParams['echannel'] = [
                        'bill_info1' => 'Pembayaran Masga',
                        'bill_info2' => $orderNumber,
                    ];
                } else {
                    $coreParams['payment_type'] = 'bank_transfer';
                    $coreParams['bank_transfer'] = [
                        'bank' => $selectedBank,
                    ];
                }

                $midtransResult = $this->midtrans->chargeCoreTransaction($coreParams);

                if (! $midtransResult['success']) {
                    Log::warning('Midtrans transaction creation failed during checkout', [
                        'order_number' => $orderNumber,
                        'error' => $midtransResult['error'] ?? 'Unknown error',
                    ]);
                }
            }

            $paymentData = [
                'order_id' => $order->id,
                'method' => $paymentMethod,
                'amount' => $grandTotal,
                'status' => 'pending',
                'gateway_ref' => 'PAY-'.Str::upper(Str::random(10)),
                'expires_at' => $expiresAt,
                'created_at' => Carbon::now(),
            ];

            if ($midtransResult && $midtransResult['success']) {
                $paymentData['transaction_id'] = $midtransResult['transaction_id'] ?? null;
                $paymentData['transaction_status'] = $midtransResult['transaction_status'] ?? 'pending';
                $paymentData['payment_type'] = $midtransResult['payment_type'] ?? null;
                $paymentData['va_number'] = $midtransResult['va_number'] ?? null;
                $paymentData['qr_string'] = $midtransResult['qr_string'] ?? null;
                $paymentData['midtrans_order_id'] = $orderNumber;
            }

            if ($paymentMethod === 'va') {
                $paymentData['bank'] = $selectedBank;
            }

            Payment::create($paymentData);

            OrderStatusLog::create([
                'order_id' => $order->id,
                'changed_by' => $user->id,
                'changed_by_type' => 'pembeli',
                'old_status' => null,
                'new_status' => 'belum_bayar',
                'note' => 'Pesanan dibuat melalui checkout.',
                'created_at' => Carbon::now(),
            ]);

            if (! empty($selectedItemIds)) {
                $cart->items()->whereIn('id', $selectedItemIds)->delete();
            } else {
                $cart->items()->delete();
            }

            return $order;
        });

        // Catat penggunaan diskon untuk setiap item yang mendapat diskon
        $discountService = app(DiscountService::class);
        foreach ($cartCalculation['items'] as $itemData) {
            $pricing = $itemData['pricing'];
            if ($pricing['has_discount'] && isset($pricing['applied_rule'])) {
                $discountService->recordUsage(
                    discountRuleId: $pricing['applied_rule']['id'],
                    orderId:        $order->id,
                    userId:         $user->id,
                    discountAmount: $pricing['discount_amount'],
                );
            }
        }

        // Kirim notifikasi email & in-app pembuatan pesanan baru (Asynchronous Queue Job)
        try {
            app(\App\Services\OrderNotificationService::class)->sendOrderCreated($order);
        } catch (\Throwable $e) {
            Log::warning('Gagal mendaftarkan notifikasi email order created', [
                'order_id' => $order->id,
                'error'    => $e->getMessage(),
            ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Pesanan berhasil dibuat. Silakan lakukan pembayaran.',
            'data' => [
                'order_number' => $orderNumber,
                'order_id' => $order->id,
                'status' => 'belum_bayar',
                'grand_total' => $grandTotal,
                'expires_at' => $expiresAt,
                'payment' => [
                    'method' => $paymentMethod,
                    'amount' => $grandTotal,
                    'status' => 'pending',
                    'gateway_ref' => $paymentData['gateway_ref'] ?? null,
                    'snap_token' => $paymentData['snap_token'] ?? null,
                    'redirect_url' => $paymentData['redirect_url'] ?? null,
                    'midtrans_order_id' => $paymentData['midtrans_order_id'] ?? null,
                    'client_key' => config('services.midtrans.client_key'),
                    'is_sandbox' => ! (bool) config('services.midtrans.is_production', false),
                    'bank' => $paymentData['bank'] ?? null,
                    'va_number' => $paymentData['va_number'] ?? null,
                    'qr_string' => $paymentData['qr_string'] ?? null,
                ],
            ],
        ], 201);
    }

    /** @param array<int, array<string, mixed>> $items */
    protected function buildMidtransItemDetails(array $items, float $grandTotal, float $shippingCost): array
    {
        $productLines = collect($items)->map(function (array $itemData): array {
            return [
                'id' => (string) $itemData['variant_id'],
                'price' => (int) round((float) $itemData['pricing']['final_subtotal']),
                'quantity' => 1,
                'name' => mb_substr(
                    ($itemData['variant']['product']['name'] ?? 'Produk Stiker').' ('.$itemData['quantity'].' item)',
                    0,
                    50
                ),
            ];
        });

        $shippingTotal = (int) round($shippingCost);
        $targetProductTotal = (int) round($grandTotal) - $shippingTotal;
        if ($productLines->isNotEmpty()) {
            $firstLine = $productLines->first();
            $firstLine['price'] += $targetProductTotal - (int) $productLines->sum('price');
            $productLines->put(0, $firstLine);
        }

        // Keep a shipping line even when rounding or discounts make it zero.
        $productLines->push([
            'id' => 'shipping',
            'price' => $shippingTotal,
            'quantity' => 1,
            'name' => 'Ongkos kirim',
        ]);

        return $productLines->all();
    }

    /**
     * GET /api/checkout
     * Mengambil daftar pesanan milik pengguna yang sedang login.
     */
    public function index(Request $request, \App\Services\OrderCancellationService $cancellationService): JsonResponse
    {
        $orders = $request->user()->orders()
            ->with(['items.variant', 'shipment', 'payment'])
            ->orderByDesc('id')
            ->get();

        // Evaluasi pesanan kedaluwarsa secara on-the-fly (lazy evaluation)
        foreach ($orders as $order) {
            if ($order->status === 'belum_bayar' && $order->expires_at && $order->expires_at->lte(\Illuminate\Support\Carbon::now())) {
                $cancellationService->cancelIfExpired($order);
                $order->refresh();
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar pesanan berhasil diambil.',
            'data' => $orders,
        ]);
    }

    /**
     * GET /api/checkout/{id}
     * Mengambil detail satu pesanan berdasarkan ID.
     */
    public function show(Request $request, int $id, \App\Services\OrderCancellationService $cancellationService): JsonResponse
    {
        $order = $request->user()->orders()
            ->with([
                'items.variant',
                'items.designFile',
                'items.designTemplate',
                'shipment',
                'payment',
                'statusLogs',
            ])
            ->find($id);

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        // Evaluasi pesanan kedaluwarsa secara on-the-fly (lazy evaluation)
        if ($order->status === 'belum_bayar' && $order->expires_at && $order->expires_at->lte(\Illuminate\Support\Carbon::now())) {
            $cancellationService->cancelIfExpired($order);
            $order->refresh();
            $order->load(['payment', 'statusLogs']);
        }

        if ($order->payment) {
            if (! $order->payment->snap_token && $order->payment->redirect_url) {
                $extractedToken = basename((string) parse_url($order->payment->redirect_url, PHP_URL_PATH));
                if ($extractedToken !== '') {
                    $order->payment->update(['snap_token' => $extractedToken]);
                }
            }
            if ($order->status === 'belum_bayar' && (
                ($order->payment->method === 'va' && ! $order->payment->va_number)
                || ($order->payment->method === 'qris' && ! $order->payment->qr_string)
            )) {
                $gatewayStatus = $this->midtrans->getTransactionStatus($order->order_number);
                if (($gatewayStatus['success'] ?? false) && (! empty($gatewayStatus['va_number']) || ! empty($gatewayStatus['qr_image_url']))) {
                    $order->payment->update([
                        'va_number' => $gatewayStatus['va_number'] ?: $order->payment->va_number,
                        'qr_string' => $gatewayStatus['qr_image_url'] ?: $order->payment->qr_string,
                        'transaction_id' => $gatewayStatus['transaction_id'] ?: $order->payment->transaction_id,
                        'transaction_status' => $gatewayStatus['transaction_status'] ?: $order->payment->transaction_status,
                        'payment_type' => $gatewayStatus['payment_type'] ?: $order->payment->payment_type,
                    ]);
                } else {
                    $coreParams = [
                        'transaction_details' => [
                            'order_id' => $order->order_number,
                            'gross_amount' => (int) round((float) $order->grand_total),
                        ],
                    ];
                    if ($order->payment->method === 'qris') {
                        $coreParams['payment_type'] = 'qris';
                    } elseif (($order->payment->bank ?? '') === 'mandiri') {
                        $coreParams['payment_type'] = 'echannel';
                        $coreParams['echannel'] = [
                            'bill_info1' => 'Pembayaran Masga',
                            'bill_info2' => $order->order_number,
                        ];
                    } else {
                        $coreParams['payment_type'] = 'bank_transfer';
                        $coreParams['bank_transfer'] = [
                            'bank' => $order->payment->bank ?: 'bca',
                        ];
                    }
                    $charged = $this->midtrans->chargeCoreTransaction($coreParams);
                    if ($charged['success'] ?? false) {
                        $order->payment->update([
                            'va_number' => $charged['va_number'] ?: $order->payment->va_number,
                            'qr_string' => $charged['qr_string'] ?: $order->payment->qr_string,
                            'transaction_id' => $charged['transaction_id'] ?: $order->payment->transaction_id,
                            'transaction_status' => $charged['transaction_status'] ?: $order->payment->transaction_status,
                            'payment_type' => $charged['payment_type'] ?: $order->payment->payment_type,
                        ]);
                    }
                }
            }
            $order->payment->setAttribute('client_key', config('services.midtrans.client_key'));
            $order->payment->setAttribute(
                'is_sandbox',
                ! (bool) config('services.midtrans.is_production', false)
            );
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Detail pesanan berhasil diambil.',
            'data' => $order,
        ]);
    }

    /**
     * POST /api/checkout/{id}/cancel
     * Pembatalan pesanan secara mandiri oleh pembeli sebelum pembayaran.
     */
    public function cancel(Request $request, int $id, \App\Services\OrderCancellationService $service): JsonResponse
    {
        $order = $request->user()->orders()->find($id);

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        try {
            $reason = $request->input('reason');
            $success = $service->cancelByBuyer($order, $reason);

            if (! $success) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Pesanan tidak dapat dibatalkan.',
                ], 422);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Pesanan berhasil dibatalkan.',
                'data' => $order->fresh(['payment', 'statusLogs']),
            ]);
        } catch (\DomainException $e) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * POST /api/checkout/{id}/complete
     * Konfirmasi pesanan telah diterima oleh pembeli.
     */
    public function complete(Request $request, int $id): JsonResponse
    {
        $order = DB::transaction(function () use ($request, $id) {
            $order = $request->user()->orders()->whereKey($id)->lockForUpdate()->first();

            if (! $order || $order->status !== 'dikirim') {
                return null;
            }

            $now = now();
            $oldStatus = $order->status;
            $order->update([
                'status' => 'selesai',
                'completed_at' => $now,
            ]);

            \App\Models\OrderStatusLog::create([
                'order_id' => $order->id,
                'changed_by' => $request->user()->id,
                'changed_by_type' => 'pembeli',
                'old_status' => $oldStatus,
                'new_status' => 'selesai',
                'note' => 'Pesanan dikonfirmasi selesai oleh pembeli.',
                'created_at' => $now,
            ]);

            return $order;
        });

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan atau belum dapat dikonfirmasi selesai.',
            ], 422);
        }

        try {
            app(\App\Services\OrderNotificationService::class)->sendOrderStatusChanged($order, 'selesai');
        } catch (\Throwable $e) {
            Log::warning('Gagal mengirimkan notifikasi konfirmasi pesanan selesai', [
                'order_id' => $order->id,
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Pesanan berhasil dikonfirmasi selesai.',
            'data' => $order->fresh(['items.variant', 'shipment', 'payment', 'statusLogs']),
        ]);
    }

    /**
     * POST /api/checkout/shipping-cost
     * Menghitung estimasi ongkos kirim berdasarkan berat dan tujuan.
     */
    public function shippingCost(CalculateShippingRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $storeSettings = StoreSetting::query()->first();
        $validated['origin_city'] = $storeSettings?->origin_city ?: 'Bandung';
        $validated['origin_postal_code'] = $storeSettings?->origin_postal_code ?: '40135';

        $rajaResult = $this->calculateViaRajaOngkir($validated);

        if ($rajaResult['success']) {
            $holidayService = app(\App\Services\StoreHolidayService::class);
            $holidayStatus = $holidayService->getHolidayStatus();
            $isHoliday = (bool) $holidayStatus['is_holiday'];
            $holidayMessage = $holidayStatus['holiday_message'];
            $estimatedDays = $rajaResult['estimated_days'] ?? 3;

            if ($isHoliday) {
                $estimatedDays += 2;
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Estimasi ongkos kirim berhasil dihitung.',
                'data' => [
                    'courier' => $validated['courier'],
                    'service' => $rajaResult['service'] ?? $validated['service'],
                    'origin_city' => $validated['origin_city'],
                    'destination_city' => $validated['destination_city'],
                    'destination_postal_code' => $validated['destination_postal_code'],
                    'weight_gram' => $validated['weight_gram'],
                    'estimated_cost' => (float) $rajaResult['estimated_cost'],
                    'estimated_days' => $estimatedDays,
                    'provider' => 'rajaongkir',
                    'is_holiday' => $isHoliday,
                    'holiday_message' => $holidayMessage,
                    'note' => $isHoliday ? 'Estimasi pengiriman dapat mengalami keterlambatan karena libur.' : null,
                ],
            ]);
        }

        return $this->calculateShippingFallback($validated);
    }

    /**
     * Hitung ongkos kirim melalui API RajaOngkir.
     */
    protected function calculateViaRajaOngkir(array $validated): array
    {
        $result = $this->attemptRajaOngkir($validated);

        if (! $result['success']) {
            Log::warning('RajaOngkir: falling back to internal calculation', [
                'origin_city' => $validated['origin_city'],
                'destination_city' => $validated['destination_city'],
                'destination_postal_code' => $validated['destination_postal_code'],
                'courier' => $validated['courier'],
                'error' => $result['error'] ?? null,
            ]);
        }

        return $result;
    }

    /**
     * Hitung ongkos kirim melalui API RajaOngkir.
     */
    protected function attemptRajaOngkir(array $validated): array
    {
        if (! $this->rajaongkir->isConfigured()) {
            return ['success' => false, 'error' => 'RajaOngkir not configured'];
        }

        $originId = $this->rajaongkir->findCityId($validated['origin_city']);
        $destinationId = $this->rajaongkir->findCityId($validated['destination_city']);

        if (! $originId || ! $destinationId) {
            return [
                'success' => false,
                'error' => 'Unable to resolve city IDs via RajaOngkir.',
            ];
        }

        return $this->rajaongkir->calculateCost([
            'origin_city_id' => $originId,
            'destination_city_id' => $destinationId,
            'weight_gram' => $validated['weight_gram'],
            'courier' => $validated['courier'],
            'service' => $validated['service'],
        ]);
    }

    /**
     * Hitung ongkos kirim dengan rumus internal (fallback).
     */
    protected function calculateShippingFallback(array $validated): JsonResponse
    {
        $weightKg = (int) $validated['weight_gram'] / 1000;
        $courier = $validated['courier'];
        $service = $validated['service'];
        $sameCity = strtolower($validated['origin_city']) === strtolower($validated['destination_city']);

        $baseRates = [
            'jne' => ['base' => 30000, 'per_kg' => 5000],
            'pos' => ['base' => 25000, 'per_kg' => 4000],
            'anteraja' => ['base' => 28000, 'per_kg' => 4500],
            'sicepat' => ['base' => 35000, 'per_kg' => 6000],
            'jnt' => ['base' => 27000, 'per_kg' => 4200],
        ];

        $rate = $baseRates[$courier] ?? $baseRates['jne'];
        $sameCityDiscount = 0.8;

        $estimatedCost = $rate['base'] + ($weightKg * $rate['per_kg']);
        if ($sameCity) {
            $estimatedCost *= $sameCityDiscount;
        }

        $estimatedCost = ceil($estimatedCost / 100) * 100;

        $deliveryDays = $sameCity ? 1 : 3;
        if ($courier === 'sicepat') {
            $deliveryDays = max(1, $deliveryDays - 1);
        }

        $holidayService = app(\App\Services\StoreHolidayService::class);
        $holidayStatus = $holidayService->getHolidayStatus();
        $isHoliday = (bool) $holidayStatus['is_holiday'];
        $holidayMessage = $holidayStatus['holiday_message'];

        if ($isHoliday) {
            $deliveryDays += 2;
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Estimasi ongkos kirim berhasil dihitung.',
            'data' => [
                'courier' => $courier,
                'service' => $service,
                'origin_city' => $validated['origin_city'],
                'destination_city' => $validated['destination_city'],
                'destination_postal_code' => $validated['destination_postal_code'],
                'weight_gram' => $validated['weight_gram'],
                'estimated_cost' => (float) $estimatedCost,
                'estimated_days' => $deliveryDays,
                'provider' => 'fallback',
                'is_holiday' => $isHoliday,
                'holiday_message' => $holidayMessage,
                'note' => $isHoliday ? 'Estimasi pengiriman dapat mengalami keterlambatan karena libur.' : null,
            ],
        ]);
    }

    /**
     * POST /api/checkout/{id}/note
     * Menambahkan atau memperbarui catatan pada pesanan.
     */
    public function addNote(UpdateOrderNoteRequest $request, int $id): JsonResponse
    {
        $user = $request->user();
        $order = $user->orders()->find($id);

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        $oldNote = $order->note;

        $order->update(['note' => $request->validated('note')]);

        OrderStatusLog::create([
            'order_id' => $order->id,
            'changed_by' => $user->id,
            'changed_by_type' => 'pembeli',
            'old_status' => $order->status,
            'new_status' => $order->status,
            'note' => 'Catatan diperbarui: '.($oldNote ?? '(kosong)').' → '.$request->validated('note'),
            'created_at' => now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Catatan pesanan berhasil diperbarui.',
            'data' => [
                'order_id' => $order->id,
                'note' => $order->note,
            ],
        ]);
    }

    /**
     * GET /api/checkout/{id}/payment
     * Mengambil detail pembayaran pesanan.
     */
    public function payment(Request $request, int $id): JsonResponse
    {
        $order = $request->user()->orders()
            ->with('payment')
            ->find($id);

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        if (! $order->payment) {
            return response()->json([
                'status' => 'error',
                'message' => 'Data pembayaran tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Detail pembayaran berhasil diambil.',
            'data' => $order->payment,
        ]);
    }
}
