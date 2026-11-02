<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shipments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('recipient_name', 100);
            $table->string('recipient_phone', 20);
            $table->text('shipping_address');
            $table->string('city', 80);
            $table->string('province', 80);
            $table->string('postal_code', 10);
            $table->string('courier', 50);
            $table->string('service', 50);
            $table->integer('total_weight_gram');
            $table->decimal('package_length_cm', 6, 1);
            $table->decimal('package_width_cm', 6, 1);
            $table->decimal('package_height_cm', 6, 1);
            $table->string('tracking_number', 50)->nullable();
            $table->string('tracking_url', 255)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipments');
    }
};
