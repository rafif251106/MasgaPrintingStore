<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class SalesDashboardController extends Controller
{
    /**
     * GET /api/admin/dashboard/sales
     * Ringkasan penjualan berdasarkan tanggal pembayaran pesanan.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'date_from' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'date_to' => [
                'sometimes',
                'required',
                'date_format:Y-m-d',
                function (string $attribute, mixed $value, \Closure $fail) use ($request): void {
                    if ($request->filled('date_from') && $value < $request->input('date_from')) {
                        $fail('Tanggal akhir harus sama dengan atau setelah tanggal awal.');
                    }
                },
            ],
        ]);

        $dateTo = Carbon::parse($filters['date_to'] ?? now()->toDateString())->endOfDay();
        $dateFrom = Carbon::parse($filters['date_from'] ?? $dateTo->copy()->subDays(29)->toDateString())->startOfDay();
        $paidStatuses = ['paid', 'dikemas', 'dikirim', 'selesai'];

        $sales = Order::query()
            ->whereIn('status', $paidStatuses)
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$dateFrom, $dateTo]);

        $dailySales = (clone $sales)
            ->selectRaw('DATE(paid_at) as date, COUNT(*) as orders, SUM(grand_total) as revenue')
            ->groupByRaw('DATE(paid_at)')
            ->orderByRaw('DATE(paid_at)')
            ->get()
            ->keyBy('date');

        $trend = [];
        for ($date = $dateFrom->copy()->startOfDay(); $date->lte($dateTo); $date->addDay()) {
            $row = $dailySales->get($date->toDateString());
            $trend[] = [
                'date' => $date->toDateString(),
                'orders' => (int) ($row->orders ?? 0),
                'revenue' => (float) ($row->revenue ?? 0),
            ];
        }

        $topProducts = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereIn('orders.status', $paidStatuses)
            ->whereNotNull('orders.paid_at')
            ->whereBetween('orders.paid_at', [$dateFrom, $dateTo])
            ->select('order_items.product_name')
            ->selectRaw('SUM(order_items.quantity) as quantity_sold, SUM(order_items.subtotal) as revenue')
            ->groupBy('order_items.product_name')
            ->orderByDesc('quantity_sold')
            ->limit(5)
            ->get()
            ->map(fn ($product) => [
                'product_name' => $product->product_name,
                'quantity_sold' => (int) $product->quantity_sold,
                'revenue' => (float) $product->revenue,
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Ringkasan penjualan berhasil diambil.',
            'data' => [
                'period' => ['date_from' => $dateFrom->toDateString(), 'date_to' => $dateTo->toDateString()],
                'summary' => [
                    'total_revenue' => (float) (clone $sales)->sum('grand_total'),
                    'total_orders' => (clone $sales)->count(),
                    'average_order_value' => (clone $sales)->avg('grand_total') ?? 0,
                ],
                'daily_sales' => $trend,
                'top_products' => $topProducts,
            ],
        ]);
    }
}
