<?php

namespace App\Http\Controllers;

use App\Services\StoreHolidayService;
use Illuminate\Http\JsonResponse;

class StoreHolidayController extends Controller
{
    protected StoreHolidayService $holidayService;

    public function __construct(StoreHolidayService $holidayService)
    {
        $this->holidayService = $holidayService;
    }

    /**
     * GET /api/store/status
     * Endpoint publik untuk memeriksa apakah toko sedang libur atau buka.
     * Digunakan oleh banner promo, header status, keranjang belanja, dan halaman checkout.
     */
    public function status(): JsonResponse
    {
        $status = $this->holidayService->getHolidayStatus();

        return response()->json([
            'status'  => 'success',
            'message' => 'Status operasional toko berhasil diambil.',
            'data'    => $status,
        ])->header('Cache-Control', 'public, max-age=60');
    }
}
