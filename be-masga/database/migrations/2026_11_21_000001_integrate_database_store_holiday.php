<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Integrasi basis data Fitur Toko Libur (PPL-14-03).
     *
     * Tujuan migrasi ini:
     * 1. Menambahkan kolom audit `holiday_activated_count` pada tabel `store_settings`
     *    untuk melacak berapa kali mode libur telah diaktifkan (analitik operasional).
     * 2. Menambahkan indeks komposit pada tabel `store_settings` untuk mendukung query
     *    deteksi jadwal libur otomatis secara efisien.
     * 3. Menambahkan indeks komposit tambahan pada tabel `orders` untuk mendukung
     *    query ringkasan pesanan aktif (getActiveOrdersSummary) yang digunakan admin
     *    sebelum mengaktifkan mode libur toko.
     * 4. Menyisipkan record default store_settings apabila tabel masih kosong,
     *    sehingga endpoint publik GET /api/store/status selalu mengembalikan data valid.
     */
    public function up(): void
    {
        // -------------------------------------------------------------------------
        // 1. Augmentasi tabel `store_settings`
        // -------------------------------------------------------------------------
        Schema::table('store_settings', function (Blueprint $table) {

            // Kolom audit: pencacah berapa kali mode libur pernah diaktifkan oleh penjual.
            // Digunakan untuk analitik frekuensi operasional toko di dashboard penjual.
            if (! Schema::hasColumn('store_settings', 'holiday_activated_count')) {
                $table->unsignedInteger('holiday_activated_count')
                    ->default(0)
                    ->after('auto_cancel_hours')
                    ->comment('Jumlah kali mode libur telah diaktifkan. Digunakan untuk analitik operasional toko.');
            }

            // Indeks komposit untuk query deteksi jadwal libur terjadwal secara efisien.
            // Query: WHERE is_holiday = 1 AND holiday_start IS NOT NULL AND holiday_end IS NOT NULL
            // Mendukung: logika StoreSetting::isCurrentlyHoliday() dan StoreHolidayService::getHolidayStatus()
            // saat membaca dari database (cache miss).
            $table->index(['is_holiday', 'holiday_start', 'holiday_end'], 'idx_store_settings_holiday_schedule');
        });

        // -------------------------------------------------------------------------
        // 2. Augmentasi tabel `orders` untuk query getActiveOrdersSummary()
        // -------------------------------------------------------------------------
        Schema::table('orders', function (Blueprint $table) {

            // Indeks komposit untuk agregasi ringkasan pesanan aktif.
            // Query: WHERE status IN ('belum_bayar', 'paid', 'dikemas', 'dikirim')
            // Mendukung: StoreHolidayService::getActiveOrdersSummary() — ditampilkan ke
            // penjual sebelum ia mengaktifkan mode libur toko.
            if (! $this->indexExists('orders', 'idx_orders_status_active_summary')) {
                $table->index(['status', 'created_at'], 'idx_orders_status_active_summary');
            }
        });

        // -------------------------------------------------------------------------
        // 3. Seed record store_settings default jika tabel masih kosong
        // -------------------------------------------------------------------------
        $count = DB::table('store_settings')->count();

        if ($count === 0) {
            DB::table('store_settings')->insert([
                'is_holiday'              => false,
                'holiday_message'         => null,
                'holiday_start'           => null,
                'holiday_end'             => null,
                'auto_cancel_hours'       => 24,
                'holiday_activated_count' => 0,
                'updated_at'              => now(),
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            if ($this->indexExists('orders', 'idx_orders_status_active_summary')) {
                $table->dropIndex('idx_orders_status_active_summary');
            }
        });

        Schema::table('store_settings', function (Blueprint $table) {
            if ($this->indexExists('store_settings', 'idx_store_settings_holiday_schedule')) {
                $table->dropIndex('idx_store_settings_holiday_schedule');
            }

            if (Schema::hasColumn('store_settings', 'holiday_activated_count')) {
                $table->dropColumn('holiday_activated_count');
            }
        });
    }

    /**
     * Memeriksa apakah sebuah indeks sudah ada di tabel tertentu.
     * Kompatibel dengan SQLite (testing) dan MySQL (produksi).
     */
    private function indexExists(string $tableName, string $indexName): bool
    {
        $connection = Schema::getConnection();
        $driver     = $connection->getDriverName();

        if ($driver === 'sqlite') {
            $indexes = $connection->select(
                "PRAGMA index_list(\"{$tableName}\")"
            );

            foreach ($indexes as $index) {
                if ($index->name === $indexName) {
                    return true;
                }
            }

            return false;
        }

        // MySQL / MariaDB
        $result = $connection->select(
            "SHOW INDEX FROM `{$tableName}` WHERE Key_name = ?",
            [$indexName]
        );

        return count($result) > 0;
    }
};
