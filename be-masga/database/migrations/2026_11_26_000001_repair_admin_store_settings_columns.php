<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ensure store configuration columns exist even when an earlier migration
     * was recorded as run against an incomplete database schema.
     */
    public function up(): void
    {
        if (! Schema::hasTable('store_settings')) {
            return;
        }

        Schema::table('store_settings', function (Blueprint $table): void {
            if (! Schema::hasColumn('store_settings', 'email_new_order_enabled')) {
                $table->boolean('email_new_order_enabled')->default(true);
            }
            if (! Schema::hasColumn('store_settings', 'email_payment_enabled')) {
                $table->boolean('email_payment_enabled')->default(true);
            }
            if (! Schema::hasColumn('store_settings', 'email_status_enabled')) {
                $table->boolean('email_status_enabled')->default(true);
            }
            if (! Schema::hasColumn('store_settings', 'email_cancellation_enabled')) {
                $table->boolean('email_cancellation_enabled')->default(true);
            }
            if (! Schema::hasColumn('store_settings', 'store_name')) {
                $table->string('store_name', 150)->default('Masga Printing');
            }
            if (! Schema::hasColumn('store_settings', 'store_address')) {
                $table->string('store_address', 500)->nullable();
            }
            if (! Schema::hasColumn('store_settings', 'origin_city')) {
                $table->string('origin_city', 120)->default('Bandung');
            }
            if (! Schema::hasColumn('store_settings', 'origin_province')) {
                $table->string('origin_province', 120)->default('Jawa Barat');
            }
            if (! Schema::hasColumn('store_settings', 'origin_postal_code')) {
                $table->string('origin_postal_code', 10)->default('40135');
            }
            if (! Schema::hasColumn('store_settings', 'origin_latitude')) {
                $table->decimal('origin_latitude', 10, 7)->nullable();
            }
            if (! Schema::hasColumn('store_settings', 'origin_longitude')) {
                $table->decimal('origin_longitude', 10, 7)->nullable();
            }
            if (! Schema::hasColumn('store_settings', 'admin_notification_email')) {
                $table->string('admin_notification_email', 254)->nullable();
            }
            if (! Schema::hasColumn('store_settings', 'enabled_couriers')) {
                $table->json('enabled_couriers')->nullable();
            }
            if (! Schema::hasColumn('store_settings', 'enabled_payment_methods')) {
                $table->json('enabled_payment_methods')->nullable();
            }
            if (! Schema::hasColumn('store_settings', 'enabled_payment_banks')) {
                $table->json('enabled_payment_banks')->nullable();
            }
        });
    }

    public function down(): void
    {
        // Deliberately keep configuration data when rolling back this repair.
    }
};
