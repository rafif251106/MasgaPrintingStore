<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\OrderCancellationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class OrderHistoryController extends Controller
{
    /**
     * GET /api/orders
     * Riwayat pesanan milik pengguna dengan filter dan pagination.
     */
    public function index(Request $request, OrderCancellationService $cancellationService): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['sometimes', 'string', 'in:belum_bayar,menunggu_verifikasi,paid,dikemas,dikirim,selesai,batal,dibatalkan'],
            'search' => ['sometimes', 'string', 'max:30'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $query = $request->user()->orders()
            ->with(['items.variant', 'shipment', 'payment', 'statusLogs'])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['search'])) {
            $query->where('order_number', 'like', '%' . addcslashes($filters['search'], '%_\\') . '%');
        }

        $orders = $query->paginate($filters['per_page'] ?? 10)->withQueryString();

        // Perbarui status unpaid kedaluwarsa hanya pada halaman yang sedang diminta.
        foreach ($orders->items() as $order) {
            if ($order->status === 'belum_bayar' && $order->expires_at && $order->expires_at->lte(Carbon::now())) {
                $cancellationService->cancelIfExpired($order);
                $order->refresh()->load(['items.variant', 'shipment', 'payment', 'statusLogs']);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Riwayat pesanan berhasil diambil.',
            'data' => $orders,
        ]);
    }
}
