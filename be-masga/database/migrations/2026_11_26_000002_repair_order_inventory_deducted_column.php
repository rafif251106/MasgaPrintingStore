<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('orders') || Schema::hasColumn('orders', 'inventory_deducted')) {
            return;
        }

        Schema::table('orders', function (Blueprint $table): void {
            $table->boolean('inventory_deducted')->default(false);
        });
    }

    public function down(): void
    {
        // Preserve inventory audit data when rolling back this repair.
    }
};
