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
        Schema::table('payments', function (Blueprint $table) {
            $table->string('snap_token')->nullable()->after('gateway_ref');
            $table->string('redirect_url')->nullable()->after('snap_token');
            $table->string('midtrans_order_id')->nullable()->after('redirect_url');
            $table->string('payment_type')->nullable()->after('midtrans_order_id');
            $table->string('transaction_id')->nullable()->after('payment_type');
            $table->string('transaction_status')->nullable()->after('transaction_id');
            $table->string('fraud_status')->nullable()->after('transaction_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'snap_token',
                'redirect_url',
                'midtrans_order_id',
                'payment_type',
                'transaction_id',
                'transaction_status',
                'fraud_status',
            ]);
        });
    }
};
