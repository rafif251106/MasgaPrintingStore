<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StoreSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreConfigurationController extends Controller
{
    private const DEFAULTS = [
        'enabled_couriers' => ['jne', 'pos', 'anteraja', 'sicepat', 'jnt'],
        'enabled_payment_methods' => ['qris', 'va'],
        'enabled_payment_banks' => ['bca', 'bni', 'bri', 'mandiri'],
    ];

    private function settings(): StoreSetting
    {
        return StoreSetting::query()->first() ?? StoreSetting::query()->create(self::DEFAULTS);
    }

    private function payload(StoreSetting $settings): array
    {
        return array_merge($settings->only([
            'email_new_order_enabled', 'email_payment_enabled', 'email_status_enabled',
            'email_cancellation_enabled', 'store_name', 'store_address', 'origin_city',
            'origin_province', 'origin_postal_code', 'origin_latitude', 'origin_longitude', 'admin_notification_email',
        ]), [
            'enabled_couriers' => $settings->enabled_couriers ?: self::DEFAULTS['enabled_couriers'],
            'enabled_payment_methods' => $settings->enabled_payment_methods ?: self::DEFAULTS['enabled_payment_methods'],
            'enabled_payment_banks' => $settings->enabled_payment_banks ?: self::DEFAULTS['enabled_payment_banks'],
        ]);
    }

    public function show(): JsonResponse
    {
        return response()->json(['status' => 'success', 'data' => $this->payload($this->settings())]);
    }

    public function publicCheckout(): JsonResponse
    {
        $settings = $this->settings();
        return response()->json(['status' => 'success', 'data' => [
            'store_name' => $settings->store_name,
            'store_address' => $settings->store_address,
            'origin_city' => $settings->origin_city,
            'origin_province' => $settings->origin_province,
            'origin_postal_code' => $settings->origin_postal_code,
            'enabled_couriers' => $settings->enabled_couriers ?: self::DEFAULTS['enabled_couriers'],
            'enabled_payment_methods' => $settings->enabled_payment_methods ?: self::DEFAULTS['enabled_payment_methods'],
            'enabled_payment_banks' => $settings->enabled_payment_banks ?: self::DEFAULTS['enabled_payment_banks'],
        ]]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email_new_order_enabled' => ['required', 'boolean'],
            'email_payment_enabled' => ['required', 'boolean'],
            'email_status_enabled' => ['required', 'boolean'],
            'email_cancellation_enabled' => ['required', 'boolean'],
            'store_name' => ['required', 'string', 'max:150'],
            'store_address' => ['nullable', 'string', 'max:500'],
            'origin_city' => ['required', 'string', 'max:120'],
            'origin_province' => ['required', 'string', 'max:120'],
            'origin_postal_code' => ['required', 'string', 'max:10'],
            'origin_latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'origin_longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'admin_notification_email' => ['nullable', 'email', 'max:254'],
            'enabled_couriers' => ['required', 'array', 'min:1'],
            'enabled_couriers.*' => ['in:jne,pos,anteraja,sicepat,jnt'],
            'enabled_payment_methods' => ['required', 'array', 'min:1'],
            'enabled_payment_methods.*' => ['in:qris,va'],
            'enabled_payment_banks' => ['required', 'array'],
            'enabled_payment_banks.*' => ['in:bca,bni,bri,mandiri'],
        ]);
        $settings = $this->settings();
        $settings->update($validated + ['updated_at' => now()]);
        return response()->json(['status' => 'success', 'message' => 'Pengaturan berhasil disimpan.', 'data' => $this->payload($settings->fresh())]);
    }
}
