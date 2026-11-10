<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class RajaOngkirService
{
    protected string $apiKey;
    protected string $baseUrl;

    public function __construct()
    {
        $this->apiKey = config('services.rajaongkir.api_key');
        $type = config('services.rajaongkir.type', 'starter');
        $this->baseUrl = $type === 'pro'
            ? 'https://pro.rajaongkir.com/api'
            : 'https://starter.rajaongkir.com/api';
    }

    public function isConfigured(): bool
    {
        return (bool) $this->apiKey;
    }

    public function findCityId(string $cityName): ?int
    {
        if (! $this->isConfigured()) {
            Log::warning('RajaOngkir: API key not configured, skipping city lookup.', ['city' => $cityName]);
            return null;
        }

        try {
            Log::info('RajaOngkir: looking up city', ['city' => $cityName]);

            $response = Http::timeout(10)->withHeaders([
                'key' => $this->apiKey,
            ])->get("{$this->baseUrl}/city", [
                'search' => $cityName,
            ]);

            if (! $response->successful()) {
                Log::warning('RajaOngkir: city lookup failed', [
                    'city' => $cityName,
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return null;
            }

            $results = $response->json('rajaongkir.results', []);

            if (! is_array($results) || empty($results)) {
                Log::warning('RajaOngkir: no city results found', ['city' => $cityName]);
                return null;
            }

            $lower = Str::lower($cityName);

            foreach ($results as $city) {
                if (Str::lower((string) ($city['city_name'] ?? '')) === $lower) {
                    Log::info('RajaOngkir: city matched exactly', [
                        'city' => $cityName,
                        'city_id' => $city['city_id'] ?? null,
                        'city_name' => $city['city_name'] ?? null,
                    ]);
                    return (int) ($city['city_id'] ?? 0);
                }
            }

            $firstId = $results[0]['city_id'] ?? 0;
            Log::info('RajaOngkir: using first city result', [
                'city' => $cityName,
                'city_id' => $firstId,
                'city_name' => $results[0]['city_name'] ?? null,
            ]);

            return (int) $firstId ?: null;
        } catch (\Throwable $e) {
            Log::error('RajaOngkir: city lookup exception', [
                'city' => $cityName,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    public function calculateCost(array $params): array
    {
        if (! $this->isConfigured()) {
            return [
                'success' => false,
                'error' => 'RajaOngkir API key not configured.',
            ];
        }

        $originId = $params['origin_city_id'] ?? null;
        $destinationId = $params['destination_city_id'] ?? null;

        if (! $originId || ! $destinationId) {
            return [
                'success' => false,
                'error' => 'Origin and destination city IDs are required.',
            ];
        }

        try {
            Log::info('RajaOngkir: calculating cost', [
                'origin' => $originId,
                'destination' => $destinationId,
                'weight' => $params['weight_gram'] ?? null,
                'courier' => $params['courier'] ?? null,
                'service' => $params['service'] ?? null,
            ]);

            $response = Http::timeout(15)->withHeaders([
                'key' => $this->apiKey,
                'Content-Type' => 'application/x-www-form-urlencoded',
            ])->post("{$this->baseUrl}/cost", [
                'origin' => $originId,
                'destination' => $destinationId,
                'weight' => (int) $params['weight_gram'],
                'courier' => $params['courier'],
            ]);

            if (! $response->successful()) {
                Log::warning('RajaOngkir: cost request failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return [
                    'success' => false,
                    'error' => 'RajaOngkir request failed.',
                ];
            }

            $results = $response->json('rajaongkir.results', []);

            if (! is_array($results) || empty($results)) {
                Log::warning('RajaOngkir: no shipping results', []);
                return [
                    'success' => false,
                    'error' => 'No shipping results from RajaOngkir.',
                ];
            }

            $courierResult = $results[0] ?? null;
            $costs = $courierResult['costs'] ?? [];

            if (! is_array($costs) || empty($costs)) {
                Log::warning('RajaOngkir: no service costs', []);
                return [
                    'success' => false,
                    'error' => 'No service costs from RajaOngkir.',
                ];
            }

            $requestedService = (string) ($params['service'] ?? '');
            $matched = null;

            foreach ($costs as $cost) {
                if (Str::lower((string) ($cost['service'] ?? '')) === Str::lower($requestedService)) {
                    $matched = $cost;
                    break;
                }
            }

            if (! $matched) {
                $matched = $costs[0];
                Log::warning('RajaOngkir: requested service not found, using first available', [
                    'requested' => $requestedService,
                    'used' => $matched['service'] ?? null,
                ]);
            }

            $costDetail = $matched['cost'][0] ?? null;

            if (! $costDetail) {
                Log::warning('RajaOngkir: no cost detail', []);
                return [
                    'success' => false,
                    'error' => 'No cost detail from RajaOngkir.',
                ];
            }

            $value = (float) ($costDetail['value'] ?? 0);
            $etd = $costDetail['etd'] ?? null;
            $estimatedDays = $this->parseEstimatedDays($etd);

            Log::info('RajaOngkir: cost calculated', [
                'service' => $matched['service'] ?? $requestedService,
                'cost' => $value,
                'etd' => $etd,
                'estimated_days' => $estimatedDays,
            ]);

            return [
                'success' => true,
                'service' => $matched['service'] ?? $requestedService,
                'estimated_cost' => $value,
                'estimated_days' => $estimatedDays,
                'raw_etd' => $etd,
            ];
        } catch (\Throwable $e) {
            Log::error('RajaOngkir: cost calculation exception', [
                'error' => $e->getMessage(),
            ]);
            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    protected function parseEstimatedDays(?string $etd): ?int
    {
        if (! $etd) {
            return null;
        }

        preg_match('/(\d+)/', $etd, $matches);

        return $matches[1] ? (int) $matches[1] : null;
    }
}
