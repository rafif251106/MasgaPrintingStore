<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Order;
use App\Mail\CustomerMessageMail;
use App\Jobs\SendOrderEmailJob;
use App\Services\OrderNotificationService;
use Illuminate\Support\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/admin/notifications/incoming-orders
     * Daftar notifikasi pesanan masuk untuk akun penjual yang sedang login.
     */
    public function incomingOrders(Request $request): JsonResponse
    {
        $perPage = min(50, max(5, (int) $request->query('per_page', 15)));
        $notifications = $request->user()->notifications()
            ->where('type', 'new_order')
            ->where('channel', 'in_app')
            ->with(['order:id,order_number,status,grand_total,user_id', 'order.user:id,name'])
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'message' => 'Notifikasi pesanan masuk berhasil diambil.',
            'data' => $notifications,
        ]);
    }

    /** GET /api/admin/notifications/incoming-orders/unread-count */
    public function incomingUnreadCount(Request $request): JsonResponse
    {
        $count = $request->user()->notifications()
            ->where('type', 'new_order')
            ->where('channel', 'in_app')
            ->where('is_read', false)
            ->count();

        return response()->json([
            'status' => 'success',
            'data' => ['unread_count' => $count],
        ]);
    }

    /** PATCH /api/admin/notifications/incoming-orders/{id}/read */
    public function markIncomingAsRead(Request $request, int $id): JsonResponse
    {
        $notification = $request->user()->notifications()
            ->where('type', 'new_order')
            ->where('channel', 'in_app')
            ->find($id);

        if (! $notification) {
            return response()->json([
                'status' => 'error',
                'message' => 'Notifikasi pesanan masuk tidak ditemukan.',
            ], 404);
        }

        $notification->markAsRead();

        return response()->json([
            'status' => 'success',
            'message' => 'Notifikasi pesanan masuk ditandai telah dibaca.',
            'data' => $notification->fresh(),
        ]);
    }

    /** PATCH /api/admin/notifications/incoming-orders/read-all */
    public function markAllIncomingAsRead(Request $request): JsonResponse
    {
        $updated = $request->user()->notifications()
            ->where('type', 'new_order')
            ->where('channel', 'in_app')
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json([
            'status' => 'success',
            'message' => "{$updated} notifikasi pesanan masuk ditandai telah dibaca.",
            'data' => ['updated_count' => $updated],
        ]);
    }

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

    /** POST /api/admin/orders/{id}/email */
    public function sendCustomerEmail(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'subject' => ['required', 'string', 'max:120'],
            'message' => ['required', 'string', 'max:5000'],
        ]);

        $order = Order::with('user')->find($id);
        if (! $order || ! $order->user || ! $order->user->email) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pelanggan untuk pesanan ini tidak ditemukan.',
            ], 404);
        }

        $subject = preg_replace('/[\r\n]+/', ' ', trim($validated['subject'])) ?? '';
        $message = trim($validated['message']);
        if ($subject === '' || $message === '') {
            return response()->json([
                'status' => 'error',
                'message' => 'Subjek dan isi email wajib diisi.',
            ], 422);
        }

        $notification = Notification::create([
            'user_id' => $order->user_id,
            'order_id' => $order->id,
            'type' => 'order_status',
            'channel' => 'email',
            'title' => '[Pesan Admin] ' . $subject,
            'message' => $message,
            'status' => 'pending',
            'is_read' => false,
            'created_at' => Carbon::now(),
        ]);

        SendOrderEmailJob::dispatch(
            recipientEmail: $order->user->email,
            mailable: new CustomerMessageMail($subject, $message, $order->user->name, $order->order_number),
            notificationId: $notification->id,
        );

        return response()->json([
            'status' => 'success',
            'message' => 'Email pelanggan masuk ke antrean pengiriman.',
            'data' => $notification->load(['user:id,name,email', 'order:id,order_number,status']),
        ], 202);
    }
}
