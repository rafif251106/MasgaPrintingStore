<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Integrasi basis data sistem notifikasi email pesanan (PPL-12-02).
     *
     * Tujuan migrasi ini:
     * 1. Menambahkan indeks komposit pada tabel `notifications` untuk mengoptimalkan
     *    query yang sering dijalankan oleh API notifikasi pembeli, admin, dan background worker.
     * 2. Menambahkan kolom `failed_at` untuk mencatat waktu eksak kegagalan pengiriman email,
     *    memudahkan audit dan SLA monitoring.
     */
    public function up(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            // Kolom audit waktu kegagalan pengiriman email
            if (! Schema::hasColumn('notifications', 'failed_at')) {
                $table->timestamp('failed_at')->nullable()->after('sent_at');
            }

            // -----------------------------------------------------------------------
            // Indeks komposit untuk query API pembeli (NotificationController::index)
            // Query: WHERE user_id = ? AND is_read = ? ORDER BY id DESC
            // Mencakup: filter unread_only, paginasi badge counter, dan daftar notifikasi
            // -----------------------------------------------------------------------
            $table->index(['user_id', 'is_read', 'created_at'], 'idx_notif_user_read_created');

            // -----------------------------------------------------------------------
            // Indeks komposit untuk monitoring admin & queue worker
            // Query: WHERE channel = 'email' AND status = 'failed'
            // Mendukung: GET /api/admin/notifications?channel=email&status=failed
            // dan statistik pengiriman (stats endpoint)
            // -----------------------------------------------------------------------
            $table->index(['channel', 'status'], 'idx_notif_channel_status');

            // -----------------------------------------------------------------------
            // Indeks komposit untuk lookup per pesanan
            // Query: WHERE order_id = ? AND type = ?
            // Mendukung: admin melihat seluruh notifikasi untuk satu pesanan tertentu
            // -----------------------------------------------------------------------
            $table->index(['order_id', 'type'], 'idx_notif_order_type');

            // -----------------------------------------------------------------------
            // Indeks komposit untuk resend mechanism & SLA monitoring
            // Query: WHERE channel = 'email' AND status IN ('failed','pending') AND created_at < ?
            // Mendukung: laporan pengiriman email yang tertunggak lebih dari N menit
            // -----------------------------------------------------------------------
            $table->index(['channel', 'status', 'created_at'], 'idx_notif_channel_status_created');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex('idx_notif_channel_status_created');
            $table->dropIndex('idx_notif_order_type');
            $table->dropIndex('idx_notif_channel_status');
            $table->dropIndex('idx_notif_user_read_created');

            if (Schema::hasColumn('notifications', 'failed_at')) {
                $table->dropColumn('failed_at');
            }
        });
    }
};
