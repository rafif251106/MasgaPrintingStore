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

        $order = Order::where('order_number', $orderNumber)->first();

        if (! $order) {
            Log::warning('Order not found for Midtrans notification', [
                'order_number' => $orderNumber,
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        $payment = $order->payment;

        if (! $payment) {
            Log::warning('Payment not found for order', [
                'order_id' => $order->id,
                'order_number' => $orderNumber,
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Data pembayaran tidak ditemukan.',
            ], 404);
        }

        $oldOrderStatus = $order->status;
        $oldPaymentStatus = $payment->status;

        [$newOrderStatus, $newPaymentStatus, $paidAt] = $this->mapStatuses(
            $transactionStatus,
            $fraudStatus,
            $paymentType
        );

        $order->update([
            'status' => $newOrderStatus,
            'paid_at' => $paidAt,
        ]);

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

        OrderStatusLog::create([
            'order_id' => $order->id,
            'changed_by' => null,
            'changed_by_type' => 'sistem',
            'old_status' => $oldOrderStatus,
            'new_status' => $newOrderStatus,
            'note' => 'Status diperbarui melalui notifikasi Midtrans ('.$transactionStatus.').',
            'created_at' => Carbon::now(),
        ]);

        Log::info('Order payment status updated via Midtrans notification', [
            'order_id' => $order->id,
            'order_number' => $orderNumber,
            'old_order_status' => $oldOrderStatus,
            'new_order_status' => $newOrderStatus,
            'old_payment_status' => $oldPaymentStatus,
            'new_payment_status' => $newPaymentStatus,
        ]);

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
                    'amount' => $order->payment->amount,
                    'expires_at' => $order->payment->expires_at,
                    'paid_at' => $order->payment->paid_at,
                ] : null,
            ],
        ]);
    }
}
