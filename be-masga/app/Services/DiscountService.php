<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\DiscountRule;
use App\Models\DiscountUsageLog;
use App\Models\Order;
use App\Models\PromoCode;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class DiscountService
{
    /**
     * Hitung diskon otomatis terbaik untuk satu varian produk dengan jumlah tertentu.
     * Menerapkan prinsip Best-Price Guarantee (memilih penghematan terbesar bagi pembeli).
     */
    public function calculateForVariant(ProductVariant $variant, int $quantity): array
    {
        $unitPrice        = (float) $variant->price;
        $originalSubtotal = round($unitPrice * $quantity, 2);

        $product = $variant->relationLoaded('product') ? $variant->product : $variant->product()->first();

        if (! $product) {
            return $this->buildEmptyResult($unitPrice, $quantity, $originalSubtotal);
        }

        // Gunakan cache rules per product (5 menit)
        $activeRules = $this->getActiveRulesForProduct($product->id);

        if ($activeRules->isEmpty()) {
            return $this->buildEmptyResult($unitPrice, $quantity, $originalSubtotal);
        }

        $bestDiscount = 0.0;
        $bestRule     = null;

        // Urutkan berdasarkan priority (ascending = prioritas tertinggi dulu)
        // lalu pilih yang nilai penghematannya terbesar (Best-Price Guarantee)
        foreach ($activeRules->sortBy('priority') as $rule) {
            if (! $rule->isEligible($originalSubtotal, $quantity)) {
                continue;
            }

            $calculated = $rule->calculateDiscount($originalSubtotal);

            if ($calculated > $bestDiscount) {
                $bestDiscount = $calculated;
                $bestRule     = $rule;
            }
        }

        if ($bestDiscount <= 0 || ! $bestRule) {
            return $this->buildEmptyResult($unitPrice, $quantity, $originalSubtotal);
        }

        $finalSubtotal      = max(0, round($originalSubtotal - $bestDiscount, 2));
        $effectiveUnitPrice = $quantity > 0 ? round($finalSubtotal / $quantity, 2) : $unitPrice;
        $effectivePercent   = $originalSubtotal > 0
            ? round(($bestDiscount / $originalSubtotal) * 100, 1)
            : 0;

        return [
            'has_discount'          => true,
            'original_unit_price'   => $unitPrice,
            'discounted_unit_price' => $effectiveUnitPrice,
            'original_subtotal'     => $originalSubtotal,
            'discount_amount'       => $bestDiscount,
            'final_subtotal'        => $finalSubtotal,
            'discount_percentage'   => $effectivePercent,
            'applied_rule'          => [
                'id'              => $bestRule->id,
                'name'            => $bestRule->name,
                'condition_type'  => $bestRule->condition_type,
                'condition_value' => (float) $bestRule->condition_value,
                'discount_type'   => $bestRule->discount_type,
                'discount_value'  => (float) $bestRule->discount_value,
                'starts_at'       => $bestRule->starts_at?->toISOString(),
                'ends_at'         => $bestRule->ends_at?->toISOString(),
                'priority'        => $bestRule->priority,
            ],
        ];
    }

    /**
     * Hitung total diskon dan rincian per item untuk seluruh keranjang belanja.
     */
    public function calculateCart(Cart $cart, ?array $itemIds = null): array
    {
        $query = $cart->items()
            ->with(['variant.product.discountRules', 'designTemplate', 'designFile']);

        if (! empty($itemIds)) {
            $query->whereIn('id', $itemIds);
        }

        $items = $query->get();

        $subtotal      = 0.0;
        $discountTotal = 0.0;
        $detailedItems = [];

        foreach ($items as $item) {
            $calc = $this->calculateForVariant($item->variant, (int) $item->quantity);

            $subtotal      += $calc['original_subtotal'];
            $discountTotal += $calc['discount_amount'];

            $itemArray           = $item->toArray();
            $itemArray['pricing'] = $calc;
            $detailedItems[]     = $itemArray;
        }

        $grandTotal = max(0, round($subtotal - $discountTotal, 2));

        return [
            'items'          => $detailedItems,
            'subtotal'       => round($subtotal, 2),
            'discount_total' => round($discountTotal, 2),
            'grand_total'    => $grandTotal,
            'has_discount'   => $discountTotal > 0,
        ];
    }

    /**
     * Validasi dan terapkan kode promo ke keranjang.
     * Mengembalikan array detail diskon tambahan atau pesan error.
     */
    public function applyPromoCode(string $code, float $cartTotal): array
    {
        $promo = PromoCode::with('discountRule')
            ->where('code', strtoupper($code))
            ->first();

        if (! $promo) {
            return ['success' => false, 'message' => 'Kode promo tidak ditemukan.'];
        }

        if (! $promo->is_active) {
            return ['success' => false, 'message' => 'Kode promo sudah tidak aktif.'];
        }

        if (! $promo->isAvailable()) {
            return ['success' => false, 'message' => 'Kuota kode promo sudah habis.'];
        }

        $rule = $promo->discountRule;
        if (! $rule || ! $rule->isEligible($cartTotal, 0)) {
            return [
                'success' => false,
                'message' => 'Syarat penggunaan kode promo belum terpenuhi.',
            ];
        }

        $discountAmount = $rule->calculateDiscount($cartTotal);

        return [
            'success'         => true,
            'promo_code_id'   => $promo->id,
            'promo_code'      => $promo->code,
            'discount_amount' => $discountAmount,
            'final_total'     => max(0, round($cartTotal - $discountAmount, 2)),
            'applied_rule'    => [
                'id'             => $rule->id,
                'name'           => $rule->name,
                'discount_type'  => $rule->discount_type,
                'discount_value' => (float) $rule->discount_value,
            ],
        ];
    }

    /**
     * Catat penggunaan diskon setelah order berhasil dibuat.
     * Gunakan atomic increment untuk mencegah race condition pada kuota terbatas.
     */
    public function recordUsage(int $discountRuleId, int $orderId, int $userId, float $discountAmount): void
    {
        DB::transaction(function () use ($discountRuleId, $orderId, $userId, $discountAmount) {
            // Atomic increment dengan guard: hanya increment jika belum melebihi max_uses
            $affected = DB::table('discount_rules')
                ->where('id', $discountRuleId)
                ->where(function ($q) {
                    $q->whereNull('max_uses')
                      ->orWhereRaw('used_count < max_uses');
                })
                ->update(['used_count' => DB::raw('used_count + 1')]);

            // Catat ke audit log terlepas dari hasil increment
            DiscountUsageLog::create([
                'discount_rule_id' => $discountRuleId,
                'order_id'         => $orderId,
                'user_id'          => $userId,
                'discount_amount'  => $discountAmount,
                'applied_at'       => now(),
            ]);

            // Invalidate cache setelah used_count berubah
            if ($affected > 0) {
                $rule = DiscountRule::find($discountRuleId);
                if ($rule) {
                    Cache::forget("discount_rules:{$rule->product_id}");
                }
            }
        });
    }

    /**
     * Kembalikan kuota penggunaan diskon jika pesanan dibatalkan (auto-cancel / manual cancel).
     */
    public function revertUsage(int $orderId): void
    {
        DB::transaction(function () use ($orderId) {
            $logs = DiscountUsageLog::where('order_id', $orderId)->get();

            foreach ($logs as $log) {
                // Decrement used_count pada aturan diskon
                DB::table('discount_rules')
                    ->where('id', $log->discount_rule_id)
                    ->where('used_count', '>', 0)
                    ->decrement('used_count');

                $rule = DiscountRule::find($log->discount_rule_id);
                if ($rule) {
                    $this->invalidateCache($rule->product_id);
                }
            }

            // Hapus log penggunaan diskon
            DiscountUsageLog::where('order_id', $orderId)->delete();
        });
    }

    /**
     * Ambil active rules per product langsung dari database (clean Eloquent).
     * Tidak disimpan ke cache eksternal agar bebas dari masalah PHP serialization/unserialize incomplete object.
     */
    private function getActiveRulesForProduct(int $productId)
    {
        return DiscountRule::where('product_id', $productId)
            ->where('is_active', true)
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn ($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>=', now()))
            ->where(fn ($q) => $q->whereNull('max_uses')->orWhereRaw('used_count < max_uses'))
            ->orderBy('priority')
            ->get();
    }

    /**
     * Invalidate cache aturan diskon untuk suatu produk.
     */
    public function invalidateCache(int $productId): void
    {
        Cache::forget("discount_rules:{$productId}");
    }

    private function buildEmptyResult(float $unitPrice, int $quantity, float $originalSubtotal): array
    {
        return [
            'has_discount'          => false,
            'original_unit_price'   => $unitPrice,
            'discounted_unit_price' => $unitPrice,
            'original_subtotal'     => $originalSubtotal,
            'discount_amount'       => 0.0,
            'final_subtotal'        => $originalSubtotal,
            'discount_percentage'   => 0.0,
            'applied_rule'          => null,
        ];
    }
}
