<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatusLog;
use App\Models\StoreSetting;
use App\Services\OrderCancellationService;
use App\Services\OrderNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class OrderController extends Controller
{
    /**
     * GET /api/admin/orders
     * Mengambil daftar pesanan toko dengan filter status, pencarian, dan pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => ['sometimes', 'nullable', 'string', 'in:belum_bayar,menunggu_verifikasi,paid,dikemas,dikirim,selesai,batal,dibatalkan'],
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'cancelled_by' => ['sometimes', 'nullable', 'string', 'in:pembeli,penjual,sistem'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);

        $query = Order::with([
            'user:id,name,email',
            'items.variant',
            'items.designFile:id,original_name,file_path,file_type,file_size_kb',
            'items.designTemplate:id,name,image_url',
            'shipment',
            'payment',
            'statusLogs',
        ])
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"))
                  ->orWhereHas('shipment', fn ($s) => $s->where('recipient_name', 'like', "%{$search}%"));
            });
        }

        if (! empty($filters['cancelled_by'])) {
            $query->where('cancelled_by', $filters['cancelled_by']);
        }

        $statuses = ['belum_bayar', 'menunggu_verifikasi', 'paid', 'dikemas', 'dikirim', 'selesai', 'batal', 'dibatalkan'];
        $statusCounts = array_fill_keys($statuses, 0);
        foreach (Order::query()
            ->selectRaw('status, COUNT(*) AS aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status') as $status => $count) {
            $statusCounts[$status] = (int) $count;
        }
        $statusCounts['semua'] = array_sum($statusCounts);

        $orders = $query->paginate($filters['per_page'] ?? 20)->withQueryString();

        return response()->json([
            'status' => 'success',
            'message' => 'Daftar pesanan admin berhasil diambil.',
            'data' => $orders,
            'meta' => [
                'status_counts' => $statusCounts,
                'active_status' => $filters['status'] ?? 'semua',
            ],
        ]);
    }

    /**
     * GET /api/admin/orders/{id}
     * Menampilkan detail lengkap suatu pesanan.
     */
    public function show(int $id): JsonResponse
    {
        $order = Order::with([
            'user:id,name,email,phone',
            'items.variant.product',
            'items.designFile:id,original_name,file_path,file_type,file_size_kb',
            'items.designTemplate:id,name,image_url',
            'shipment',
            'payment',
            'statusLogs',
        ])
            ->find($id);

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Detail pesanan berhasil diambil.',
            'data' => $order,
        ]);
    }

    /**
     * PATCH /api/admin/orders/{id}/status
     * Memperbarui tahap pengerjaan dan menyimpan audit trail ke order_status_logs.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:dikemas,dikirim,selesai'],
            'note' => ['sometimes', 'nullable', 'string', 'max:255'],
            'tracking_number' => ['required_if:status,dikirim', 'nullable', 'string', 'max:100'],
        ]);

        $allowedTransitions = [
            'paid' => 'dikemas',
            'dikemas' => 'dikirim',
            'dikirim' => 'selesai',
        ];

        $order = DB::transaction(function () use ($request, $id, $validated, $allowedTransitions) {
            $order = Order::whereKey($id)->lockForUpdate()->first();

            if (! $order || ($allowedTransitions[$order->status] ?? null) !== $validated['status']) {
                return null;
            }

            $oldStatus = $order->status;
            $now = now();
            $changes = ['status' => $validated['status']];

            if ($validated['status'] === 'dikirim') {
                $changes['shipped_at'] = $now;
                $shipment = $order->shipment()->lockForUpdate()->first();
                if (! $shipment) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'tracking_number' => 'Data pengiriman pesanan belum tersedia.',
                    ]);
                }
                $shipment->update(['tracking_number' => trim($validated['tracking_number'])]);
            } elseif ($validated['status'] === 'selesai') {
                $changes['completed_at'] = $now;
            }

            $order->update($changes);

            OrderStatusLog::create([
                'order_id' => $order->id,
                'changed_by' => $request->user()->id,
                'changed_by_type' => 'penjual',
                'old_status' => $oldStatus,
                'new_status' => $validated['status'],
                'note' => $validated['note'] ?? 'Status pesanan diperbarui oleh admin.',
                'created_at' => $now,
            ]);

            return $order;
        });

        if (! $order) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Pesanan tidak ditemukan atau transisi status tidak valid.',
            ], 422);
        }

        // Kirim notifikasi email & in-app ke pembeli setelah status berhasil diperbarui
        try {
            app(OrderNotificationService::class)->sendOrderStatusChanged($order, $order->status);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Gagal mengirimkan notifikasi perubahan status pesanan', [
                'order_id' => $order->id,
                'status'   => $order->status,
                'error'    => $e->getMessage(),
            ]);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Status pesanan berhasil diperbarui dan dicatat dalam riwayat.',
            'data'    => $order->fresh(['statusLogs']),
        ]);
    }

    /**
     * POST /api/admin/orders/cancel-expired
     * Memicu pemindaian dan pembatalan pesanan yang telah kedaluwarsa secara manual (sweep batch).
     */
    public function cancelExpired(Request $request, OrderCancellationService $service): JsonResponse
    {
        $limit = min(500, max(1, (int) $request->input('limit', 100)));
        $result = $service->cancelExpiredOrders($limit);

        return response()->json([
            'status' => 'success',
            'message' => "Proses auto-cancel selesai. {$result['total_cancelled']} pesanan kedaluwarsa berhasil dibatalkan.",
            'data' => $result,
        ]);
    }

    /**
     * GET /api/admin/orders/auto-cancel-stats
     * Statistik ringkasan terkait auto-cancel dan status pesanan belum bayar.
     */
    public function autoCancelStats(): JsonResponse
    {
        $now = Carbon::now();
        $setting = StoreSetting::first();
        $autoCancelHours = $setting?->auto_cancel_hours ?? 24;

        $unpaidCount = Order::where('status', 'belum_bayar')->count();
        $expiredUnpaidCount = Order::where('status', 'belum_bayar')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', $now)
            ->count();
        $autoCancelledTotal = Order::where('status', 'batal')
            ->where('cancelled_by', 'sistem')
            ->count();
        $buyerCancelledTotal = Order::where('status', 'batal')
            ->where('cancelled_by', 'pembeli')
            ->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'auto_cancel_hours'      => $autoCancelHours,
                'total_unpaid'           => $unpaidCount,
                'expired_pending_cancel' => $expiredUnpaidCount,
                'total_auto_cancelled'   => $autoCancelledTotal,
                'total_buyer_cancelled'  => $buyerCancelledTotal,
            ],
        ]);
    }

    /**
     * POST /api/admin/orders/{id}/cancel
     * Pembatalan pesanan secara manual oleh admin.
     */
    public function cancel(Request $request, int $id, OrderCancellationService $service): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'max:255'],
        ], [
            'reason.required' => 'Alasan pembatalan pesanan wajib diisi.',
            'reason.max'      => 'Alasan pembatalan maksimal 255 karakter.',
        ]);

        $order = Order::find($id);

        if (! $order) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pesanan tidak ditemukan.',
            ], 404);
        }

        try {
            $admin = $request->user();
            $success = $service->cancelByAdmin($order, $validated['reason'], $admin->id);

            if (! $success) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Pesanan tidak dapat dibatalkan.',
                ], 422);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Pesanan berhasil dibatalkan oleh admin.',
                'data' => $order->fresh(['payment', 'statusLogs']),
            ]);
        } catch (\DomainException $e) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * GET /api/admin/store-settings/auto-cancel
     * Mengambil konfigurasi batas waktu auto-cancel (jam).
     */
    public function getAutoCancelSetting(): JsonResponse
    {
        $setting = StoreSetting::first();

        return response()->json([
            'status' => 'success',
            'data' => [
                'auto_cancel_hours' => $setting?->auto_cancel_hours ?? 24,
                'updated_at'        => $setting?->updated_at?->toISOString(),
            ],
        ]);
    }

    /**
     * PUT /api/admin/store-settings/auto-cancel
     * Memperbarui batas waktu auto-cancel pesanan toko.
     */
    public function updateAutoCancelSetting(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'auto_cancel_hours' => ['required', 'integer', 'min:1', 'max:168'],
        ], [
            'auto_cancel_hours.required' => 'Batas waktu auto-cancel wajib diisi.',
            'auto_cancel_hours.integer'  => 'Batas waktu auto-cancel harus berupa angka bulat.',
            'auto_cancel_hours.min'      => 'Batas waktu auto-cancel minimal 1 jam.',
            'auto_cancel_hours.max'      => 'Batas waktu auto-cancel maksimal 168 jam (7 hari).',
        ]);

        $setting = StoreSetting::firstOrCreate([], [
            'is_holiday'        => false,
            'auto_cancel_hours' => 24,
        ]);

        $setting->update([
            'auto_cancel_hours' => $validated['auto_cancel_hours'],
            'updated_at'        => Carbon::now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Batas waktu auto-cancel pesanan berhasil diubah menjadi {$setting->auto_cancel_hours} jam.",
            'data' => [
                'auto_cancel_hours' => $setting->auto_cancel_hours,
                'updated_at'        => $setting->updated_at?->toISOString(),
            ],
        ]);
    }
}
