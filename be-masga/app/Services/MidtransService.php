<?php

namespace App\Services;

use Midtrans\Config;
use Midtrans\Snap;
use Midtrans\Transaction;

class MidtransService
{
    public function __construct()
    {
        Config::$serverKey = config('services.midtrans.server_key');
        Config::$clientKey = config('services.midtrans.client_key');
        Config::$isProduction = (bool) config('services.midtrans.is_production', false);
        Config::$isSanitized = true;
        Config::$is3ds = true;
    }

    /**
     * Buat Snap Token untuk pembayaran Midtrans.
     */
    public function createSnapTransaction(array $params): array
    {
        try {
            $transaction = Snap::createTransaction($params);

            return [
                'success' => true,
                'snap_token' => $transaction->snap_token ?? null,
                'redirect_url' => $transaction->redirect_url ?? null,
                'token' => $transaction->token ?? null,
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Transaksi notification handler untuk webhook Midtrans.
     */
    public function handleNotification(array $notification): array
    {
        try {
            $statusResponse = Transaction::status($notification['transaction_id']);
            $transaction = json_decode(
                json_encode($statusResponse, JSON_THROW_ON_ERROR),
                true,
                512,
                JSON_THROW_ON_ERROR
            );
            /** @var array<string, mixed> $transaction */

            return [
                'success' => true,
                'transaction_status' => $transaction['transaction_status'] ?? null,
                'order_id' => $transaction['order_id'] ?? null,
                'payment_type' => $transaction['payment_type'] ?? null,
                'transaction_id' => $transaction['transaction_id'] ?? null,
                'gross_amount' => $transaction['gross_amount'] ?? null,
                'fraud_status' => $transaction['fraud_status'] ?? null,
                'va_number' => $transaction['va_numbers'][0]['va_number']
                    ?? $transaction['payment_code']
                    ?? null,
                'qr_string' => data_get(
                    collect($transaction['actions'] ?? [])->firstWhere('name', 'generate-qr-code'),
                    'url'
                ),
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }
}
