<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    private const PAID_STATUSES = ['paid', 'dikemas', 'dikirim', 'selesai'];

    /**
     * GET /api/admin/customers
     * Daftar pelanggan yang pernah membuat pesanan beserta ringkasan transaksinya.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);

        $query = User::query()
            ->where('role', 'pembeli')
            ->whereHas('orders')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => fn ($orders) => $orders->whereIn('status', self::PAID_STATUSES)], 'grand_total')
            ->withMax('orders', 'created_at')
            ->orderByDesc('orders_max_created_at')
            ->orderByDesc('id');

        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function ($users) use ($search) {
                $users->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $customers = $query->paginate($filters['per_page'] ?? 20)->withQueryString();

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar pelanggan berhasil diambil.',
            'data' => $customers,
        ]);
    }

    /**
     * GET /api/admin/customers/{id}
     * Data kontak pelanggan dan riwayat transaksinya.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $filters = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);

        $customer = User::query()
            ->where('role', 'pembeli')
            ->withCount('orders')
            ->withSum(['orders as total_spent' => fn ($orders) => $orders->whereIn('status', self::PAID_STATUSES)], 'grand_total')
            ->withMax('orders', 'created_at')
            ->find($id);

        if (! $customer) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pelanggan tidak ditemukan.',
            ], 404);
        }

        $orders = Order::query()
            ->where('user_id', $customer->id)
            ->with(['items', 'shipment', 'payment', 'statusLogs'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($filters['per_page'] ?? 10)
            ->withQueryString();

        return response()->json([
            'status' => 'success',
            'message' => 'Data pelanggan dan riwayat transaksi berhasil diambil.',
            'data' => [
                'customer' => $customer->only(['id', 'name', 'email', 'phone', 'created_at', 'orders_count', 'total_spent', 'orders_max_created_at']),
                'orders' => $orders,
            ],
        ]);
    }
}
