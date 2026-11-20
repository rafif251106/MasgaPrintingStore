<?php

namespace App\Http\Middleware;

use App\Services\StoreHolidayService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureStoreIsOpen
{
    protected StoreHolidayService $holidayService;

    public function __construct(StoreHolidayService $holidayService)
    {
        $this->holidayService = $holidayService;
    }

    /**
     * Memastikan toko sedang beroperasi (tidak libur) sebelum memproses pembuatan pesanan baru.
     * Menerapkan prinsip fail-fast arsitektural untuk menghemat siklus CPU & database.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $holidayStatus = $this->holidayService->getHolidayStatus();

        if ($holidayStatus['is_holiday']) {
            return response()->json([
                'status'     => 'error',
                'error_code' => 'STORE_ON_HOLIDAY',
                'message'    => $holidayStatus['effective_message'] ?? 'Toko sedang libur sementara dan tidak menerima pesanan baru.',
                'data'       => [
                    'is_holiday'      => true,
                    'holiday_message' => $holidayStatus['holiday_message'],
                    'holiday_start'   => $holidayStatus['holiday_start'],
                    'holiday_end'     => $holidayStatus['holiday_end'],
                ],
            ], 422);
        }

        return $next($request);
    }
}
