<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('discount_rules', function (Blueprint $table) {
            $table->timestamp('starts_at')->nullable()->after('is_active');
            $table->timestamp('ends_at')->nullable()->after('starts_at');
            $table->unsignedInteger('max_uses')->nullable()->after('ends_at');
            $table->unsignedInteger('used_count')->default(0)->after('max_uses');
            $table->unsignedTinyInteger('priority')->default(10)->after('used_count');

            $table->index(['is_active', 'starts_at', 'ends_at'], 'idx_active_time');
        });
    }

    public function down(): void
    {
        Schema::table('discount_rules', function (Blueprint $table) {
            $table->dropIndex('idx_active_time');
            $table->dropColumn(['starts_at', 'ends_at', 'max_uses', 'used_count', 'priority']);
        });
    }
};
