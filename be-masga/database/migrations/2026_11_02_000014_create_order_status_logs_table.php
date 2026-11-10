<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_status_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->enum('changed_by_type', ['pembeli', 'penjual', 'sistem']);
            $table->enum('old_status', ['belum_bayar', 'menunggu_verifikasi', 'paid', 'dikemas', 'dikirim', 'selesai', 'batal', 'dibatalkan'])->nullable();
            $table->enum('new_status', ['belum_bayar', 'menunggu_verifikasi', 'paid', 'dikemas', 'dikirim', 'selesai', 'batal', 'dibatalkan']);
            $table->string('note', 255)->nullable();
            $table->timestamp('created_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_status_logs');
    }
};
