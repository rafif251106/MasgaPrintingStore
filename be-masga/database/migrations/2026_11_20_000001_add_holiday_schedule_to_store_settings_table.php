<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Integrasi Fitur Toko Libur: Menambahkan penjadwalan tanggal mulai dan akhir libur toko.
     */
    public function up(): void
    {
        Schema::table('store_settings', function (Blueprint $table) {
            if (! Schema::hasColumn('store_settings', 'holiday_start')) {
                $table->timestamp('holiday_start')->nullable()->after('holiday_message');
            }
            if (! Schema::hasColumn('store_settings', 'holiday_end')) {
                $table->timestamp('holiday_end')->nullable()->after('holiday_start');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('store_settings', function (Blueprint $table) {
            if (Schema::hasColumn('store_settings', 'holiday_end')) {
                $table->dropColumn('holiday_end');
            }
            if (Schema::hasColumn('store_settings', 'holiday_start')) {
                $table->dropColumn('holiday_start');
            }
        });
    }
};
