<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Modifikasi tabel 'orders' untuk indexing dan metadata pembatalan
        Schema::table('orders', function (Blueprint $table) {
            // Kolom eksplisit untuk menyimpan alasan pembatalan langsung pada entitas order
            if (! Schema::hasColumn('orders', 'cancellation_reason')) {
                $table->string('cancellation_reason', 255)->nullable()->after('cancelled_by');
            }

            // Indeks komposit kritis untuk Auto-Cancel Engine:
            // Query: WHERE status = 'belum_bayar' AND expires_at <= NOW()
            $table->index(['status', 'expires_at'], 'idx_orders_status_expires_at');

            // Indeks komposit untuk riwayat pesanan pelanggan & lazy auto-cancel evaluation:
            // Query: WHERE user_id = ? AND status = ? ORDER BY created_at DESC
            $table->index(['user_id', 'status', 'created_at'], 'idx_orders_user_status_created');

            // Indeks komposit untuk agregasi statistik admin & audit pembatalan:
            // Query: WHERE status = 'batal' AND cancelled_by = ?
            $table->index(['status', 'cancelled_by', 'cancelled_at'], 'idx_orders_status_cancelled');
        });

        // 2. Modifikasi tabel 'order_status_logs' untuk mempercepat audit trail timeline
        Schema::table('order_status_logs', function (Blueprint $table) {
            // Indeks pencarian riwayat status per order terurut berdasarkan waktu
            $table->index(['order_id', 'created_at'], 'idx_status_logs_order_created');

            // Indeks analisis status pembatalan
            $table->index(['new_status', 'created_at'], 'idx_status_logs_new_status_created');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('order_status_logs', function (Blueprint $table) {
            $table->dropIndex('idx_status_logs_order_created');
            $table->dropIndex('idx_status_logs_new_status_created');
        });

        Schema::table('orders', function (Blueprint $table) {
            $table->dropIndex('idx_orders_status_expires_at');
            $table->dropIndex('idx_orders_user_status_created');
            $table->dropIndex('idx_orders_status_cancelled');

            if (Schema::hasColumn('orders', 'cancellation_reason')) {
                $table->dropColumn('cancellation_reason');
            }
        });
    }
};
