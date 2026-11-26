<?php

namespace App\Services;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\StockAlert;

class StockAlertService
{
    /**
     * Keep one unread alert per variant while its stock is below the threshold.
     */
    public function generateIfNeeded(ProductVariant $variant, Product $product): void
    {
        if ((int) $variant->stock > (int) $product->low_stock_threshold) {
            StockAlert::query()
                ->where('variant_id', $variant->id)
                ->unread()
                ->update(['is_read' => true]);

            return;
        }

        $alreadyUnread = StockAlert::query()
            ->where('variant_id', $variant->id)
            ->unread()
            ->exists();

        if ($alreadyUnread) {
            return;
        }

        StockAlert::create([
            'variant_id' => $variant->id,
            'stock_at_alert' => (int) $variant->stock,
            'threshold' => (int) $product->low_stock_threshold,
            'is_read' => false,
            'created_at' => now(),
        ]);
    }
}
