<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->timestamp('email_verification_expires_at')->nullable();
        });
        Schema::table('product_variants', function (Blueprint $table): void {
            $table->string('option1_name', 50)->nullable();
            $table->string('option1_value', 80)->nullable();
            $table->string('option2_name', 50)->nullable();
            $table->string('option2_value', 80)->nullable();
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->boolean('inventory_deducted')->default(false);
        });

        Schema::table('store_settings', function (Blueprint $table): void {
            $table->boolean('email_new_order_enabled')->default(true);
            $table->boolean('email_payment_enabled')->default(true);
            $table->boolean('email_status_enabled')->default(true);
            $table->boolean('email_cancellation_enabled')->default(true);
            $table->string('store_name', 150)->default('Masga Printing');
            $table->string('store_address', 500)->nullable();
            $table->string('origin_city', 120)->default('Bandung');
            $table->string('origin_province', 120)->default('Jawa Barat');
            $table->string('origin_postal_code', 10)->default('40135');
            $table->decimal('origin_latitude', 10, 7)->nullable();
            $table->decimal('origin_longitude', 10, 7)->nullable();
            $table->string('admin_notification_email', 254)->nullable();
            $table->json('enabled_couriers')->nullable();
            $table->json('enabled_payment_methods')->nullable();
            $table->json('enabled_payment_banks')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('email_verification_expires_at');
        });
        Schema::table('product_variants', function (Blueprint $table): void {
            $table->dropColumn(['option1_name', 'option1_value', 'option2_name', 'option2_value']);
        });
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropColumn('inventory_deducted');
        });
        Schema::table('store_settings', function (Blueprint $table): void {
            $table->dropColumn([
                'email_new_order_enabled', 'email_payment_enabled', 'email_status_enabled',
                'email_cancellation_enabled', 'store_name', 'store_address', 'origin_city',
                'origin_province', 'origin_postal_code', 'origin_latitude', 'origin_longitude',
                'admin_notification_email', 'enabled_couriers',
                'enabled_payment_methods', 'enabled_payment_banks',
            ]);
        });
    }
};
