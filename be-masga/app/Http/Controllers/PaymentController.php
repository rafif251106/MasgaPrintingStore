<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\Payment;
use App\Services\MidtransService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    protected MidtransService $midtrans;

    public function __construct(MidtransService $midtrans)
    {
        $this->midtrans = $midtrans;
    }

    /**
     * POST /api/payment/notification
     * Midtrans payment notification webhook (no authentication required).
     */
    public function notification(Request $request): JsonResponse
    {
        $notification = $request->all();

        Log::info('Midtrans notification received', [
            'order_id' => $notification['order_id'] ?? null,
            'transaction_status' => $notification['transaction_status'] ?? null,
            'payment_type' => $notification['payment_type'] ?? null,
            'fraud_status' => $notification['fraud_status'] ?? null,
        ]);

        $result = $this->midtrans->handleNotification($notification);

        if (! $result['success']) {
            Log::error('Midtrans notification handling failed', [
                'error' => $result['error'] ?? null,
                'notification' => $notification,
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal memproses notifikasi pembayaran.',
            ], 400);
        }

        $orderNumber = $result['order_id'] ?? null;
        $transactionStatus = $result['transaction_status'] ?? null;
        $fraudStatus = $result['fraud_status'] ?? null;
        $paymentType = $result['payment_type'] ?? null;
        $transactionId = $result['transaction_id'] ?? null;
        $grossAmount = $result['gross_amount'] ?? null;

        if (! $orderNumber) {
            Log::warning('Midtrans notification without order_id', $notification);

            return response()->json([
                'status' => 'error',
                'message' => 'Order ID tidak ditemukan dalam notifikasi.',
            ], 400);
        }

        $orderExists = Order::where('order_number', $orderNumber)->exists();

        if (! $orderExists) {
            Log::warning('Order not found for Midtrans notification', [
                'order_number' => $orderNumber,
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        if (! is_numeric($grossAmount) || (int) round((float) $grossAmount) !== (int) round((float) Order::where('order_number', $orderNumber)->value('grand_total'))) {
            Log::warning('Midtrans notification amount mismatch', ['order_number' => $orderNumber]);

            return response()->json(['status' => 'error', 'message' => 'Nominal pembayaran tidak sesuai.'], 400);
        }

        $updated = DB::transaction(function () use ($orderNumber, $transactionStatus, $fraudStatus, $paymentType, $transactionId, $result): ?array {
            $order = Order::where('order_number', $orderNumber)->lockForUpdate()->first();
            $payment = $order?->payment()->lockForUpdate()->first();

            if (! $order || ! $payment) {
                return null;
            }

            $oldOrderStatus = $order->status;
            $oldPaymentStatus = $payment->status;
            [$newOrderStatus, $newPaymentStatus, $paidAt] = $this->mapStatuses(
                (string) $transactionStatus,
                $fraudStatus,
                $paymentType
            );

            // A late pending/failed notification must never undo a confirmed payment.
            if ($oldPaymentStatus === 'paid' && $newPaymentStatus !== 'paid') {
                return ['order' => $order, 'old_order_status' => $oldOrderStatus, 'old_payment_status' => $oldPaymentStatus];
            }

            $order->update(['status' => $newOrderStatus, 'paid_at' => $paidAt ?: $order->paid_at]);
            $payment->update([
                'status' => $newPaymentStatus,
                'payment_type' => $paymentType,
                'transaction_id' => $transactionId ?: $payment->transaction_id,
                'transaction_status' => $transactionStatus,
                'fraud_status' => $fraudStatus,
                'va_number' => $result['va_number'] ?? $payment->va_number,
                'qr_string' => $result['qr_string'] ?? $payment->qr_string,
                'paid_at' => $paidAt ?: $payment->paid_at,
            ]);

            if ($oldOrderStatus !== $newOrderStatus) {
                OrderStatusLog::create([
                    'order_id' => $order->id,
                    'changed_by' => null,
                    'changed_by_type' => 'sistem',
                    'old_status' => $oldOrderStatus,
                    'new_status' => $newOrderStatus,
                    'note' => 'Status diperbarui melalui notifikasi Midtrans ('.$transactionStatus.').',
                    'created_at' => Carbon::now(),
                ]);
            }

            return ['order' => $order, 'old_order_status' => $oldOrderStatus, 'old_payment_status' => $oldPaymentStatus];
        });

        if (! $updated) {
            return response()->json(['status' => 'error', 'message' => 'Data pembayaran tidak ditemukan.'], 404);
        }

        $order = $updated['order'];
        $oldOrderStatus = $updated['old_order_status'];
        $oldPaymentStatus = $updated['old_payment_status'];
        $newOrderStatus = $order->status;
        $newPaymentStatus = $order->payment()->value('status');

        Log::info('Order payment status updated via Midtrans notification', [
            'order_id' => $order->id,
            'order_number' => $orderNumber,
            'old_order_status' => $oldOrderStatus,
            'new_order_status' => $newOrderStatus,
            'old_payment_status' => $oldPaymentStatus,
            'new_payment_status' => $newPaymentStatus,
        ]);

        // Kirim email hanya saat pembayaran benar-benar berubah menjadi lunas
        // atau pesanan baru berubah menjadi batal, agar webhook berulang tidak duplikasi.
        $paymentWasConfirmed = $oldPaymentStatus !== 'paid' && $newPaymentStatus === 'paid';
        $orderWasCancelled = $oldOrderStatus !== 'batal' && $newOrderStatus === 'batal';
        if ($paymentWasConfirmed || $orderWasCancelled) {
            try {
                $notificationService = app(\App\Services\OrderNotificationService::class);
                if ($paymentWasConfirmed) {
                    $notificationService->sendPaymentConfirmed($order);
                } elseif ($orderWasCancelled) {
                    $notificationService->sendOrderCancelled($order, 'sistem', 'Pembayaran tidak berhasil / kedaluwarsa.');
                }
            } catch (\Throwable $e) {
                Log::warning('Gagal mengirimkan notifikasi dari webhook Midtrans', [
                    'order_id' => $order->id,
                    'error'    => $e->getMessage(),
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Notifikasi pembayaran diproses.',
        ]);
    }

    /**
     * Map Midtrans transaction status to order and payment status.
     */
    protected function mapStatuses(string $transactionStatus, ?string $fraudStatus, ?string $paymentType): array
    {
        $paidAt = null;

        switch ($transactionStatus) {
            case 'settlement':
            case 'capture':
                // For credit card, check fraud status
                if ($paymentType === 'credit_card' && $fraudStatus === 'challenge') {
                    return ['menunggu_verifikasi', 'pending', null];
                }
                $paidAt = Carbon::now();

                return ['paid', 'paid', $paidAt];

            case 'pending':
                return ['belum_bayar', 'pending', null];

            case 'deny':
            case 'expire':
            case 'cancel':
            case 'failure':
                return ['batal', 'failed', null];

            default:
                return ['belum_bayar', 'pending', null];
        }
    }

    /**
     * GET /api/payment/status/{orderNumber}
     * Check payment status for an order (public endpoint for frontend polling).
     */
    public function status(string $orderNumber): JsonResponse
    {
        $order = Order::where('order_number', $orderNumber)
            ->with(['payment'])
            ->first();

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        $payment = $order->payment;
        $isSandbox = ! (bool) config('services.midtrans.is_production', false);
        $gatewayStatus = null;

        // Webhook delivery is asynchronous and can be delayed. Reconcile against
        // Midtrans whenever the buyer polls this endpoint so a confirmed payment
        // is reflected even when the notification has not reached this server.
        if ($payment && $payment->status !== 'paid') {
            $gatewayStatus = $this->midtrans->getTransactionStatus($order->order_number);
            $gatewayAmount = $gatewayStatus['gross_amount'] ?? null;

            if (
                ($gatewayStatus['success'] ?? false)
                && ! empty($gatewayStatus['transaction_status'])
                && is_numeric($gatewayAmount)
                && (int) round((float) $gatewayAmount) === (int) round((float) $order->grand_total)
            ) {
                $transactionStatus = (string) $gatewayStatus['transaction_status'];
                $fraudStatus = $gatewayStatus['fraud_status'] ?? null;
                $paymentType = $gatewayStatus['payment_type'] ?? null;
                [$newOrderStatus, $newPaymentStatus, $paidAt] = $this->mapStatuses(
                    $transactionStatus,
                    $fraudStatus,
                    $paymentType
                );

                $transition = DB::transaction(function () use ($order, $payment, $gatewayStatus, $transactionStatus, $fraudStatus, $paymentType, $newOrderStatus, $newPaymentStatus, $paidAt): ?array {
                    $lockedOrder = Order::whereKey($order->id)->lockForUpdate()->first();
                    $lockedPayment = $lockedOrder?->payment()->lockForUpdate()->first();
                    if (! $lockedOrder || ! $lockedPayment || $lockedPayment->status === 'paid') {
                        return null;
                    }

                    $oldStatus = $lockedOrder->status;
                    $oldPaymentStatus = $lockedPayment->status;
                    $lockedOrder->update([
                        'status' => $newOrderStatus,
                        'paid_at' => $paidAt ?: $lockedOrder->paid_at,
                    ]);
                    $lockedPayment->update([
                        'status' => $newPaymentStatus,
                        'payment_type' => $paymentType ?: $lockedPayment->payment_type,
                        'transaction_id' => $gatewayStatus['transaction_id'] ?? $lockedPayment->transaction_id,
                        'transaction_status' => $transactionStatus,
                        'fraud_status' => $fraudStatus,
                        'va_number' => $gatewayStatus['va_number'] ?? $lockedPayment->va_number,
                        'qr_string' => $gatewayStatus['qr_image_url'] ?? $lockedPayment->qr_string,
                        'paid_at' => $paidAt ?: $lockedPayment->paid_at,
                    ]);

                    if ($oldStatus !== $newOrderStatus) {
                        OrderStatusLog::create([
                            'order_id' => $lockedOrder->id,
                            'changed_by' => null,
                            'changed_by_type' => 'sistem',
                            'old_status' => $oldStatus,
                            'new_status' => $newOrderStatus,
                            'note' => 'Status diperbarui melalui pemeriksaan status Midtrans ('.$transactionStatus.').',
                            'created_at' => Carbon::now(),
                        ]);
                    }

                    return [
                        'old_order_status' => $oldStatus,
                        'old_payment_status' => $oldPaymentStatus,
                        'new_order_status' => $newOrderStatus,
                        'new_payment_status' => $newPaymentStatus,
                    ];
                });

                $order->refresh();
                $payment = $order->payment;

                if ($transition && (
                    ($transition['old_payment_status'] !== 'paid' && $transition['new_payment_status'] === 'paid')
                    || ($transition['old_order_status'] !== 'batal' && $transition['new_order_status'] === 'batal')
                )) {
                    try {
                        $notificationService = app(\App\Services\OrderNotificationService::class);
                        if ($transition['old_payment_status'] !== 'paid' && $transition['new_payment_status'] === 'paid') {
                            $notificationService->sendPaymentConfirmed($order);
                        } elseif ($transition['old_order_status'] !== 'batal' && $transition['new_order_status'] === 'batal') {
                            $notificationService->sendOrderCancelled($order, 'sistem', 'Pembayaran tidak berhasil / kedaluwarsa.');
                        }
                    } catch (\Throwable $e) {
                        Log::warning('Gagal mengirimkan notifikasi dari pemeriksaan status Midtrans', [
                            'order_id' => $order->id,
                            'error' => $e->getMessage(),
                        ]);
                    }
                }
            }
        }

        // Snap only creates a QR after the customer chooses QRIS in its UI.
        // In sandbox, retrieve the QR image URL so it can be pasted into the simulator.
        if ($isSandbox && $payment && $payment->method === 'qris' && ! $payment->qr_string) {
            $gatewayStatus ??= $this->midtrans->getTransactionStatus($order->order_number);
            if (($gatewayStatus['success'] ?? false) && ! empty($gatewayStatus['qr_image_url'])) {
                $payment->update([
                    'qr_string' => $gatewayStatus['qr_image_url'],
                    'transaction_id' => $gatewayStatus['transaction_id'] ?: $payment->transaction_id,
                    'transaction_status' => $gatewayStatus['transaction_status'] ?: $payment->transaction_status,
                    'payment_type' => $gatewayStatus['payment_type'] ?: $payment->payment_type,
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Status pembayaran berhasil diambil.',
            'data' => [
                'order_number' => $order->order_number,
                'order_status' => $order->status,
                'payment' => $order->payment ? [
                    'method' => $order->payment->method,
                    'status' => $order->payment->status,
                    'payment_type' => $order->payment->payment_type,
                    'transaction_status' => $order->payment->transaction_status,
                    'transaction_id' => $order->payment->transaction_id,
                    'fraud_status' => $order->payment->fraud_status,
                    'va_number' => $order->payment->va_number,
                    'qr_string' => $order->payment->qr_string,
                    'qr_image_url' => $order->payment->qr_string,
                    'is_sandbox' => $isSandbox,
                    'amount' => $order->payment->amount,
                    'expires_at' => $order->payment->expires_at,
                    'paid_at' => $order->payment->paid_at,
                ] : null,
            ],
        ]);
    }
}
