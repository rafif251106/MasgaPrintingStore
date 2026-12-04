<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateHolidaySettingRequest;
use App\Services\StoreHolidayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreHolidayController extends Controller
{
    protected StoreHolidayService $holidayService;

    public function __construct(StoreHolidayService $holidayService)
    {
        $this->holidayService = $holidayService;
    }

    /**
     * GET /api/admin/store-settings/holiday
     * Mengambil konfigurasi lengkap fitur toko libur dan ringkasan pesanan aktif.
     */
    public function show(): JsonResponse
    {
        $status = $this->holidayService->getHolidayStatus(true);
        $activeOrders = $this->holidayService->getActiveOrdersSummary();

        return response()->json([
            'status'  => 'success',
            'message' => 'Konfigurasi status toko libur berhasil diambil.',
            'data'    => array_merge($status, [
                'active_orders_summary' => $activeOrders,
            ]),
        ]);
    }

    /**
     * PUT /api/admin/store-settings/holiday
     * Memperbarui pengaturan toko libur (status, pesan kustom, dan jadwal).
     */
    public function update(UpdateHolidaySettingRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $updatedStatus = $this->holidayService->updateHolidaySetting($validated);

        $stateText = $updatedStatus['is_holiday'] ? 'Libur' : 'Buka (Aktif Menerima Pesanan)';

        return response()->json([
            'status'  => 'success',
            'message' => "Pengaturan toko libur berhasil diperbarui. Status toko sekarang: {$stateText}.",
            'data'    => $updatedStatus,
        ]);
    }

    /**
     * POST /api/admin/store-settings/holiday/toggle
     * Aksi cepat toggle status toko antara Buka dan Libur.
     */
    public function toggle(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'holiday_message' => ['nullable', 'string', 'max:255'],
        ], [
            'holiday_message.max' => 'Pesan notifikasi libur tidak boleh melebihi 255 karakter.',
        ]);

        $updatedStatus = $this->holidayService->toggleHoliday($validated['holiday_message'] ?? null);

        $stateText = $updatedStatus['is_holiday'] ? 'Libur' : 'Buka (Aktif Menerima Pesanan)';

        return response()->json([
            'status'  => 'success',
            'message' => "Status toko berhasil diubah menjadi: {$stateText}.",
            'data'    => $updatedStatus,
        ]);
    }
}
