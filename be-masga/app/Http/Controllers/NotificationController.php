<?php

namespace App\Http\Controllers;

use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/notifications
     * Menampilkan daftar notifikasi milik pengguna yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = $user->hasMany(Notification::class, 'user_id')
            ->with('order:id,order_number,status,grand_total')
            ->orderByDesc('id');

        if ($request->filled('channel')) {
            $query->where('channel', $request->query('channel'));
        }

        if ($request->query('unread_only') === 'true') {
            $query->where('is_read', false);
        }

        $perPage = min(50, max(5, (int) $request->query('per_page', 15)));
        $notifications = $query->paginate($perPage);

        return response()->json([
            'status'  => 'success',
            'message' => 'Daftar notifikasi berhasil diambil.',
            'data'    => $notifications,
        ]);
    }

    /**
     * GET /api/notifications/unread-count
     * Menghitung jumlah notifikasi yang belum dibaca (badge counter).
     */
    public function unreadCount(Request $request): JsonResponse
    {
        $count = $request->user()->hasMany(Notification::class, 'user_id')
            ->where('is_read', false)
            ->count();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'unread_count' => $count,
            ],
        ]);
    }

    /**
     * PATCH /api/notifications/{id}/read
     * Menandai satu notifikasi sebagai telah dibaca.
     */
    public function markAsRead(Request $request, int $id): JsonResponse
    {
        $notification = $request->user()->hasMany(Notification::class, 'user_id')->find($id);

        if (! $notification) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Notifikasi tidak ditemukan.',
            ], 404);
        }

        $notification->markAsRead();

        return response()->json([
            'status'  => 'success',
            'message' => 'Notifikasi ditandai sebagai telah dibaca.',
            'data'    => $notification->fresh(),
        ]);
    }

    /**
     * PATCH /api/notifications/read-all
     * Menandai seluruh notifikasi pengguna sebagai telah dibaca.
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        $updated = $request->user()->hasMany(Notification::class, 'user_id')
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'status'  => 'success',
            'message' => "{$updated} notifikasi berhasil ditandai sebagai telah dibaca.",
            'data'    => [
                'updated_count' => $updated,
            ],
        ]);
    }
}
