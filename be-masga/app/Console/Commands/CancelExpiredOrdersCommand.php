<?php

namespace App\Console\Commands;

use App\Services\OrderCancellationService;
use Illuminate\Console\Command;

class CancelExpiredOrdersCommand extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'orders:cancel-expired {--limit=100 : Maksimum pesanan yang diproses dalam satu eksekusi}';

    /**
     * The console command description.
     */
    protected $description = 'Membatalkan pesanan yang belum dibayar dan telah melewati batas waktu pembayaran (auto-cancel)';

    /**
     * Execute the console command.
     */
    public function handle(OrderCancellationService $service): int
    {
        $limit = max(1, (int) $this->option('limit'));

        $this->info("Menjalankan pemindaian pesanan kedaluwarsa (Limit: {$limit})...");

        $result = $service->cancelExpiredOrders($limit);

        $this->info("Pemindaian selesai.");
        $this->line("- Total pesanan kedaluwarsa ditemukan : {$result['total_found']}");
        $this->line("- Total pesanan berhasil dibatalkan  : {$result['total_cancelled']}");

        if (! empty($result['cancelled_orders'])) {
            $this->newLine();
            $this->table(
                ['No.', 'Nomor Pesanan Dibatalkan'],
                array_map(fn ($idx, $orderNumber) => [$idx + 1, $orderNumber], array_keys($result['cancelled_orders']), $result['cancelled_orders'])
            );
        }

        return self::SUCCESS;
    }
}
