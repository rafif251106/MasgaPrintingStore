<?php

namespace App\Services;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\DiscountRule;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Support\Collection;

class DiscountService
{
    /**
     * Hitung diskon otomatis terbaik untuk satu varian produk dengan jumlah tertentu.
     * Menerapkan prinsip Best-Price Guarantee (memilih penghematan terbesar bagi pembeli).
     */
    public function calculateForVariant(ProductVariant $variant, int $quantity): array
    {
        $unitPrice = (float) $variant->price;
        $originalSubtotal = round($unitPrice * $quantity, 2);

        // Ambil aturan diskon aktif untuk produk varian ini
        $product = $variant->relationLoaded('product') ? $variant->product : $variant->product()->first();
        
        if (! $product) {
            return $this->buildEmptyResult($unitPrice, $quantity, $originalSubtotal);
        }

        $activeRules = $product->relationLoaded('discountRules')
            ? $product->discountRules->where('is_active', true)
            : $product->discountRules()->where('is_active', true)->get();

        if ($activeRules->isEmpty()) {
            return $this->buildEmptyResult($unitPrice, $quantity, $originalSubtotal);
        }

        $bestDiscount = 0.0;
        $bestRule = null;

        foreach ($activeRules as $rule) {
            $isEligible = false;
            $conditionVal = (float) $rule->condition_value;

            if ($rule->condition_type === 'min_quantity' && $quantity >= $conditionVal) {
                $isEligible = true;
            } elseif ($rule->condition_type === 'min_order_amount' && $originalSubtotal >= $conditionVal) {
                $isEligible = true;
            }

            if ($isEligible) {
                $discountVal = (float) $rule->discount_value;
                if ($rule->discount_type === 'percentage') {
                    $calculated = round(($originalSubtotal * $discountVal) / 100, 2);
                } else {
                    // Tipe fixed (flat cut)
                    $calculated = round(min($originalSubtotal, $discountVal), 2);
                }

                if ($calculated > $bestDiscount) {
                    $bestDiscount = $calculated;
                    $bestRule = $rule;
                }
            }
        }

        if ($bestDiscount <= 0 || ! $bestRule) {
            return $this->buildEmptyResult($unitPrice, $quantity, $originalSubtotal);
        }

        $finalSubtotal = max(0, round($originalSubtotal - $bestDiscount, 2));
        $effectiveUnitPrice = $quantity > 0 ? round($finalSubtotal / $quantity, 2) : $unitPrice;
        $effectivePercent = $originalSubtotal > 0 ? round(($bestDiscount / $originalSubtotal) * 100, 1) : 0;

        return [
            'has_discount'           => true,
            'original_unit_price'    => $unitPrice,
            'discounted_unit_price'  => $effectiveUnitPrice,
            'original_subtotal'      => $originalSubtotal,
            'discount_amount'        => $bestDiscount,
            'final_subtotal'         => $finalSubtotal,
            'discount_percentage'    => $effectivePercent,
            'applied_rule'           => [
                'id'              => $bestRule->id,
                'name'            => $bestRule->name,
                'condition_type'  => $bestRule->condition_type,
                'condition_value' => (float) $bestRule->condition_value,
                'discount_type'   => $bestRule->discount_type,
                'discount_value'  => (float) $bestRule->discount_value,
            ],
        ];
    }

    /**
     * Hitung total diskon dan rincian per item untuk seluruh keranjang belanja.
     */
    public function calculateCart(Cart $cart): array
    {
        $items = $cart->items()
            ->with(['variant.product.discountRules' => fn ($q) => $q->where('is_active', true), 'designTemplate', 'designFile'])
            ->get();

        $subtotal = 0.0;
        $discountTotal = 0.0;
        $detailedItems = [];

        foreach ($items as $item) {
            $calc = $this->calculateForVariant($item->variant, (int) $item->quantity);

            $subtotal += $calc['original_subtotal'];
            $discountTotal += $calc['discount_amount'];

            $itemArray = $item->toArray();
            $itemArray['pricing'] = $calc;
            $detailedItems[] = $itemArray;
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
