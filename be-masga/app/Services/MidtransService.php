<?php

namespace App\Services;

use Midtrans\Config;
use Midtrans\Snap;

class MidtransService
{
    public function __construct()
    {
        $mode = config('services.midtrans.mode', 'dev');
        $isProduction = $mode === 'prod';

        Config::$serverKey = config('services.midtrans.server_key');
        Config::$clientKey = config('services.midtrans.client_key');
        Config::$isProduction = $isProduction;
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
            $transaction = Snap::transaction($notification);

            return [
                'success' => true,
                'transaction_status' => $transaction->transaction_status,
                'order_id' => $transaction->order_id,
                'payment_type' => $transaction->payment_type,
                'transaction_id' => $transaction->transaction_id,
                'gross_amount' => $transaction->gross_amount,
                'fraud_status' => $transaction->fraud_status ?? null,
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }
}
