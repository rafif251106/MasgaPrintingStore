<?php

namespace App\Services;

use App\Models\Order;
use App\Models\StoreSetting;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

/**
 * Service untuk mengelola status operasional dan libur toko (Vacation / Holiday Mode).
 *
 * Menerapkan arsitektur caching untuk efisiensi beban database pada sistem e-commerce
 * bertrafik tinggi, serta menyediakan domain logic untuk validasi checkout dan transparansi
 * status operasional bagi pembeli maupun admin.
 */
class StoreHolidayService
{
    public const CACHE_KEY = 'store:holiday_status';
    public const CACHE_TTL_SECONDS = 3600; // 1 Jam

    /**
     * Mendapatkan status toko libur saat ini.
     * Menggunakan strategi Cache-Aside untuk performa tinggi pada jalur publik & checkout.
     *
     * @param bool $forceFresh Apakah perlu memotong cache dan membaca langsung dari database.
     * @return array<string, mixed>
     */
    public function getHolidayStatus(bool $forceFresh = false): array
    {
        if ($forceFresh) {
            $this->clearCache();
        }

        return Cache::remember(self::CACHE_KEY, self::CACHE_TTL_SECONDS, function (): array {
            $setting = StoreSetting::first();

            if (! $setting) {
                return [
                    'is_holiday'        => false,
                    'is_open'           => true,
                    'can_checkout'      => true,
                    'holiday_message'   => null,
                    'effective_message' => null,
                    'holiday_start'     => null,
                    'holiday_end'       => null,
                    'updated_at'        => null,
                    'notice'            => 'Toko Masga Printing buka dan siap menerima pesanan.',
                ];
            }

            $isHoliday = $setting->isCurrentlyHoliday();
            $canCheckout = ! $isHoliday;
            $effectiveMessage = $isHoliday ? $setting->getEffectiveHolidayMessage() : null;

            return [
                'is_holiday'        => $isHoliday,
                'is_open'           => ! $isHoliday,
                'can_checkout'      => $canCheckout,
                'holiday_message'   => $setting->holiday_message,
                'effective_message' => $effectiveMessage,
                'holiday_start'     => $setting->holiday_start?->toISOString(),
                'holiday_end'       => $setting->holiday_end?->toISOString(),
                'updated_at'        => $setting->updated_at?->toISOString(),
                'notice'            => $isHoliday
                    ? $effectiveMessage
                    : 'Toko Masga Printing buka dan siap menerima pesanan.',
            ];
        });
    }

    /**
     * Memperbarui konfigurasi toko libur oleh admin / penjual.
     *
     * @param array{
     *     is_holiday: bool,
     *     holiday_message?: string|null,
     *     holiday_start?: string|null,
     *     holiday_end?: string|null
     * } $data
     * @return array<string, mixed>
     */
    public function updateHolidaySetting(array $data): array
    {
        $setting = StoreSetting::firstOrCreate([], [
            'is_holiday'        => false,
            'auto_cancel_hours' => 24,
        ]);

        $updatePayload = [
            'is_holiday'      => (bool) $data['is_holiday'],
            'holiday_message' => ! empty($data['holiday_message']) ? trim($data['holiday_message']) : null,
            'holiday_start'   => ! empty($data['holiday_start']) ? Carbon::parse($data['holiday_start']) : null,
            'holiday_end'     => ! empty($data['holiday_end']) ? Carbon::parse($data['holiday_end']) : null,
            'updated_at'      => Carbon::now(),
        ];

        $setting->update($updatePayload);
        $this->clearCache();

        Log::info('Store holiday status updated', [
            'is_holiday'      => $setting->is_holiday,
            'holiday_message' => $setting->holiday_message,
            'holiday_start'   => $setting->holiday_start?->toISOString(),
            'holiday_end'     => $setting->holiday_end?->toISOString(),
        ]);

        return $this->getHolidayStatus(true);
    }

    /**
     * Toggle cepat status libur toko (On / Off).
     *
     * @param string|null $message Pesan notifikasi libur opsional saat mengaktifkan.
     * @return array<string, mixed>
     */
    public function toggleHoliday(?string $message = null): array
    {
        $setting = StoreSetting::firstOrCreate([], [
            'is_holiday'        => false,
            'auto_cancel_hours' => 24,
        ]);

        $newHolidayState = ! (bool) $setting->is_holiday;

        $updatePayload = [
            'is_holiday' => $newHolidayState,
            'updated_at' => Carbon::now(),
        ];

        if ($newHolidayState && ! empty($message)) {
            $updatePayload['holiday_message'] = trim($message);
        }

        $setting->update($updatePayload);
        $this->clearCache();

        Log::info('Store holiday status toggled', [
            'new_is_holiday' => $newHolidayState,
            'message'        => $setting->holiday_message,
        ]);

        return $this->getHolidayStatus(true);
    }

    /**
     * Memeriksa apakah toko sedang libur (metode ringkas untuk guard controller).
     */
    public function isStoreOnHoliday(): bool
    {
        $status = $this->getHolidayStatus();

        return (bool) ($status['is_holiday'] ?? false);
    }

    /**
     * Mengambil ringkasan pesanan aktif yang belum tuntas untuk pertimbangan admin sebelum libur.
     *
     * @return array<string, int>
     */
    public function getActiveOrdersSummary(): array
    {
        return [
            'total_active'      => Order::whereIn('status', ['belum_bayar', 'paid', 'dikemas', 'dikirim'])->count(),
            'unpaid'            => Order::where('status', 'belum_bayar')->count(),
            'needs_processing'  => Order::where('status', 'paid')->count(),
            'packaging'         => Order::where('status', 'dikemas')->count(),
            'shipping'          => Order::where('status', 'dikirim')->count(),
        ];
    }

    /**
     * Menghapus cache status libur toko untuk konsistensi instan.
     */
    public function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
