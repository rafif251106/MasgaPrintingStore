<?php

namespace App\Services;

use Midtrans\Config;
use Midtrans\CoreApi;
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
     * Buat transaksi Core API langsung (QRIS / Virtual Account) agar QR & nomor VA langsung tersedia.
     */
    public function chargeCoreTransaction(array $params): array
    {
        try {
            $response = CoreApi::charge($params);
            $transaction = json_decode(json_encode($response, JSON_THROW_ON_ERROR), true);

            return [
                'success' => true,
                'transaction_id' => $transaction['transaction_id'] ?? null,
                'transaction_status' => $transaction['transaction_status'] ?? null,
                'payment_type' => $transaction['payment_type'] ?? null,
                'va_number' => $this->extractVaNumber($transaction),
                'qr_string' => $this->extractQrUrl($transaction),
            ];
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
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
                'snap_token' => $transaction->snap_token ?? $transaction->token ?? null,
                'redirect_url' => $transaction->redirect_url ?? null,
                'token' => $transaction->token ?? $transaction->snap_token ?? null,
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
                'va_number' => $this->extractVaNumber($transaction),
                'qr_string' => $this->extractQrUrl($transaction),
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
                'va_number' => $this->extractVaNumber($transaction),
                'qr_image_url' => $this->extractQrUrl($transaction),
            ];
        } catch (\Throwable $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /** @param array<string, mixed> $transaction */
    private function extractVaNumber(array $transaction): ?string
    {
        if (! empty($transaction['va_numbers'][0]['va_number'])) {
            return (string) $transaction['va_numbers'][0]['va_number'];
        }

        if (! empty($transaction['permata_va_number'])) {
            return (string) $transaction['permata_va_number'];
        }

        if (! empty($transaction['bill_key'])) {
            return trim(($transaction['biller_code'] ?? '').' '.$transaction['bill_key']);
        }

        return ! empty($transaction['payment_code']) ? (string) $transaction['payment_code'] : null;
    }

    /** @param array<string, mixed> $transaction */
    private function extractQrUrl(array $transaction): ?string
    {
        $actionUrl = data_get(
            collect($transaction['actions'] ?? [])->first(
                fn ($action) => in_array($action['name'] ?? '', ['generate-qr-code', 'generate-qr-code-v2'], true)
            ),
            'url'
        );

        if (is_string($actionUrl) && $actionUrl !== '') {
            return $actionUrl;
        }

        return ! empty($transaction['qr_string']) ? (string) $transaction['qr_string'] : null;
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
