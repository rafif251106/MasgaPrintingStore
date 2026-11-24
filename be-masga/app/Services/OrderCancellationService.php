<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\Payment;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class OrderCancellationService
{
    public function __construct(
        protected DiscountService $discountService,
        protected MidtransService $midtransService,
    ) {}

    /**
     * Membatalkan pesanan secara otomatis jika telah melewati batas waktu pembayaran (expires_at <= now()).
     * Mengembalikan true jika berhasil dibatalkan, false jika belum kedaluwarsa atau bukan status belum_bayar.
     */
    public function cancelIfExpired(Order $order): bool
    {
        if ($order->status !== 'belum_bayar') {
            return false;
        }

        if (! $order->expires_at || $order->expires_at->gt(Carbon::now())) {
            return false;
        }

        return $this->executeCancellation(
            order: $order,
            cancelledBy: 'sistem',
            note: 'Pesanan dibatalkan otomatis oleh sistem karena melewati batas waktu pembayaran.',
            changedById: null
        );
    }

    /**
     * Membatalkan seluruh pesanan yang kedaluwarsa secara batch (digunakan oleh scheduler / background worker / admin sweep).
     * Mengembalikan ringkasan statistik proses pembatalan.
     */
    public function cancelExpiredOrders(int $limit = 100): array
    {
        $expiredOrders = Order::where('status', 'belum_bayar')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', Carbon::now())
            ->limit($limit)
            ->get();

        $processed = 0;
        $orderNumbers = [];

        foreach ($expiredOrders as $order) {
            if ($this->executeCancellation(
                order: $order,
                cancelledBy: 'sistem',
                note: 'Pesanan dibatalkan otomatis oleh sistem karena melewati batas waktu pembayaran.',
                changedById: null
            )) {
                $processed++;
                $orderNumbers[] = $order->order_number;
            }
        }

        return [
            'total_found' => $expiredOrders->count(),
            'total_cancelled' => $processed,
            'cancelled_orders' => $orderNumbers,
        ];
    }

    /**
     * Pembatalan pesanan secara manual oleh pembeli.
     */
    public function cancelByBuyer(Order $order, ?string $reason = null): bool
    {
        if ($order->status !== 'belum_bayar') {
            throw new \DomainException('Hanya pesanan berstatus belum bayar yang dapat dibatalkan.');
        }

        $note = 'Pesanan dibatalkan oleh pembeli.';
        if (! empty($reason)) {
            $note .= ' Alasan: ' . trim($reason);
        }

        return $this->executeCancellation(
            order: $order,
            cancelledBy: 'pembeli',
            note: $note,
            changedById: $order->user_id
        );
    }

    /**
     * Pembatalan pesanan secara manual oleh admin/penjual.
     */
    public function cancelByAdmin(Order $order, string $reason, ?int $adminId = null): bool
    {
        if (! in_array($order->status, ['belum_bayar', 'menunggu_verifikasi'])) {
            throw new \DomainException('Pesanan dengan status saat ini tidak dapat dibatalkan.');
        }

        $note = 'Pesanan dibatalkan oleh penjual/admin. Alasan: ' . trim($reason);

        return $this->executeCancellation(
            order: $order,
            cancelledBy: 'penjual',
            note: $note,
            changedById: $adminId
        );
    }

    /**
     * Eksekusi transaksi database pembatalan pesanan secara atomik & race-condition safe.
     */
    protected function executeCancellation(
        Order $order,
        string $cancelledBy,
        string $note,
        ?int $changedById = null
    ): bool {
        $cancelled = DB::transaction(function () use ($order, $cancelledBy, $note, $changedById) {
            // Pessimistic locking baris order untuk mencegah konflik konkurensi dengan webhook pembayaran
            $lockedOrder = Order::where('id', $order->id)->lockForUpdate()->first();

            if (! $lockedOrder || ! in_array($lockedOrder->status, ['belum_bayar', 'menunggu_verifikasi'])) {
                return false;
            }

            $oldStatus = $lockedOrder->status;
            $now = Carbon::now();

            $lockedOrder->update([
                'status' => 'batal',
                'cancelled_by' => $cancelledBy,
                'cancellation_reason' => $note,
                'cancelled_at' => $now,
            ]);

            // Update status payment terkait jika masih pending
            $payment = $lockedOrder->payment()->lockForUpdate()->first();
            if ($payment && $payment->status === 'pending') {
                $payment->update([
                    'status' => 'expired',
                ]);
            }

            // Catat log riwayat audit perubahan status
            OrderStatusLog::create([
                'order_id' => $lockedOrder->id,
                'changed_by' => $changedById,
                'changed_by_type' => $cancelledBy,
                'old_status' => $oldStatus,
                'new_status' => 'batal',
                'note' => $note,
                'created_at' => $now,
            ]);

            if ($lockedOrder->inventory_deducted) {
                $reservedItems = DB::table('order_items')
                    ->where('order_id', $lockedOrder->id)
                    ->select('variant_id')
                    ->selectRaw('SUM(quantity) AS quantity')
                    ->groupBy('variant_id')
                    ->get();

                foreach ($reservedItems as $reservedItem) {
                    $variant = DB::table('product_variants')
                        ->where('id', $reservedItem->variant_id)
                        ->lockForUpdate()
                        ->first();
                    if ($variant) {
                        DB::table('product_variants')
                            ->where('id', $reservedItem->variant_id)
                            ->increment('stock', (int) $reservedItem->quantity);
                    }
                }

                $lockedOrder->update(['inventory_deducted' => false]);
            }

            // Revert kuota penggunaan diskon / promo yang sebelumnya dipotong
            $this->discountService->revertUsage($lockedOrder->id);

            // Batalkan transaksi di sisi gateway Midtrans jika token/order_id tersedia
            if ($payment && $payment->midtrans_order_id) {
                try {
                    $this->midtransService->cancelTransaction($payment->midtrans_order_id);
                } catch (\Throwable $e) {
                    Log::warning('Gagal membatalkan transaksi Midtrans saat order dibatalkan', [
                        'order_number' => $lockedOrder->order_number,
                        'error' => $e->getMessage(),
                    ]);
                }
            }

            return true;
        });

        if ($cancelled) {
            try {
                app(\App\Services\OrderNotificationService::class)->sendOrderCancelled($order, $cancelledBy, $note);
            } catch (\Throwable $e) {
                Log::warning('Gagal mengirimkan notifikasi email order cancelled', [
                    'order_id' => $order->id,
                    'error'    => $e->getMessage(),
                ]);
            }
        }

        return $cancelled;
    }
}
