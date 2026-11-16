<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Services\OrderNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/admin/notifications
     * Daftar seluruh log notifikasi sistem dengan filter channel, status, dan tipe.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Notification::with(['user:id,name,email', 'order:id,order_number,status'])
            ->orderByDesc('id');

        if ($request->filled('channel')) {
            $query->where('channel', $request->query('channel'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->query('type'));
        }

        if ($request->filled('order_id')) {
            $query->where('order_id', $request->query('order_id'));
        }

        $perPage = min(100, max(5, (int) $request->query('per_page', 20)));
        $notifications = $query->paginate($perPage);

        return response()->json([
            'status'  => 'success',
            'message' => 'Daftar log notifikasi admin berhasil diambil.',
            'data'    => $notifications,
        ]);
    }

    /**
     * GET /api/admin/notifications/stats
     * Statistik pengiriman email dan notifikasi pesanan.
     */
    public function stats(): JsonResponse
    {
        $emailStats = [
            'total_emails' => Notification::where('channel', 'email')->count(),
            'sent'         => Notification::where('channel', 'email')->where('status', 'sent')->count(),
            'pending'      => Notification::where('channel', 'email')->where('status', 'pending')->count(),
            'failed'       => Notification::where('channel', 'email')->where('status', 'failed')->count(),
        ];

        $inAppStats = [
            'total_in_app' => Notification::where('channel', 'in_app')->count(),
            'unread'       => Notification::where('channel', 'in_app')->where('is_read', false)->count(),
        ];

        return response()->json([
            'status' => 'success',
            'data'   => [
                'email'  => $emailStats,
                'in_app' => $inAppStats,
            ],
        ]);
    }

    /**
     * POST /api/admin/notifications/{id}/resend
     * Mencoba mengirim ulang email notifikasi yang gagal atau tertunda.
     */
    public function resend(int $id, OrderNotificationService $service): JsonResponse
    {
        $notification = Notification::with(['user', 'order'])->find($id);

        if (! $notification) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Data notifikasi tidak ditemukan.',
            ], 404);
        }

        if ($notification->channel !== 'email') {
            return response()->json([
                'status'  => 'error',
                'message' => 'Hanya notifikasi bertipe email yang dapat dikirim ulang.',
            ], 422);
        }

        $dispatched = $service->resendNotification($notification);

        if (! $dispatched) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Tidak dapat mengirim ulang email. Periksa data pesanan dan pengguna terkait.',
            ], 422);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Email notifikasi berhasil dimasukkan kembali ke antrean pengiriman.',
            'data'    => $notification->fresh(),
        ]);
    }
}
