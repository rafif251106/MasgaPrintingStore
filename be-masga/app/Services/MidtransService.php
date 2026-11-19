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

        $caBundle = $this->resolveCaBundle();
        if ($caBundle) {
            // The SDK merges curl options and expects this header key to exist.
            Config::$curlOptions[CURLOPT_HTTPHEADER] ??= [];
            Config::$curlOptions[CURLOPT_CAINFO] = $caBundle;
        }
    }

    /** Find a valid certificate bundle when PHP's configured path is stale. */
    private function resolveCaBundle(): ?string
    {
        $configured = config('services.midtrans.ca_bundle');
        if (is_string($configured) && is_file($configured)) {
            return $configured;
        }

        $phpConfigured = ini_get('curl.cainfo');
        if (is_string($phpConfigured) && is_file($phpConfigured)) {
            return $phpConfigured;
        }

        $directory = dirname(PHP_BINARY);
        while ($directory !== dirname($directory)) {
            if (strtolower(basename($directory)) === 'laragon') {
                $laragonBundle = $directory.DIRECTORY_SEPARATOR.'etc'.DIRECTORY_SEPARATOR.'ssl'.DIRECTORY_SEPARATOR.'cacert.pem';
                if (is_file($laragonBundle)) {
                    return $laragonBundle;
                }
            }

            $directory = dirname($directory);
        }

        return null;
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
     * Membatalkan transaksi Snap di sisi Midtrans.
     */
    public function cancelTransaction(string $orderId): array
    {
        try {
            $response = Transaction::cancel($orderId);

            return [
                'success' => true,
                'response' => $response,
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
            $transaction = $this->fetchTransactionStatus($notification['transaction_id']);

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

    /** Look up a Snap transaction by transaction ID or merchant order ID. */
    public function getTransactionStatus(string $id): array
    {
        try {
            $transaction = $this->fetchTransactionStatus($id);

            return [
                'success' => true,
                'transaction_status' => $transaction['transaction_status'] ?? null,
                'payment_type' => $transaction['payment_type'] ?? null,
                'transaction_id' => $transaction['transaction_id'] ?? null,
                'gross_amount' => $transaction['gross_amount'] ?? null,
                'fraud_status' => $transaction['fraud_status'] ?? null,
                'va_number' => $transaction['va_numbers'][0]['va_number']
                    ?? $transaction['payment_code']
                    ?? null,
                'qr_image_url' => data_get(
                    collect($transaction['actions'] ?? [])->firstWhere('name', 'generate-qr-code'),
                    'url'
                ),
            ];
        } catch (\Throwable $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /** @return array<string, mixed> */
    private function fetchTransactionStatus(string $id): array
    {
        $statusResponse = Transaction::status($id);
        $transaction = json_decode(
            json_encode($statusResponse, JSON_THROW_ON_ERROR),
            true,
            512,
            JSON_THROW_ON_ERROR
        );

        return is_array($transaction) ? $transaction : [];
    }
}
