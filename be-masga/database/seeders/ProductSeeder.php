<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create categories
        $stikerDieCut = Category::firstOrCreate(['slug' => 'stiker-die-cut'], [
            'name' => 'Stiker Die Cut',
            'slug' => 'stiker-die-cut',
        ]);

        $stikerLabel = Category::firstOrCreate(['slug' => 'stiker-label'], [
            'name' => 'Stiker Label',
            'slug' => 'stiker-label',
        ]);

        $stikerVinyl = Category::firstOrCreate(['slug' => 'stiker-vinyl'], [
            'name' => 'Stiker Vinyl',
            'slug' => 'stiker-vinyl',
        ]);

        $labelKemasan = Category::firstOrCreate(['slug' => 'label-kemasan'], [
            'name' => 'Label Kemasan',
            'slug' => 'label-kemasan',
        ]);

        $stikerHologram = Category::firstOrCreate(['slug' => 'stiker-hologram'], [
            'name' => 'Stiker Hologram',
            'slug' => 'stiker-hologram',
        ]);

        $stikerTransparan = Category::firstOrCreate(['slug' => 'stiker-transparan'], [
            'name' => 'Stiker Transparan',
            'slug' => 'stiker-transparan',
        ]);

        // Seed products and their sellable variants so catalog prices are available
        // immediately after `php artisan migrate:fresh --seed`.
        $products = [
            [
                'category' => $stikerDieCut,
                'name' => 'Sticker Die Cut Astronaut',
                'description' => 'Sticker die cut presisi dengan bahan vinyl waterproof anti luntur dan tahan goresan.',
                'image_url' => 'https://res.cloudinary.com/z6awjxcp/image/upload/v1794064180/products/defaults/astronaut/e0bb67f2-9c4a-42da-9331-e64ac68e6ca0.svg',
                'variants' => [
                    ['size_label' => '5 x 5 cm', 'width_mm' => 50, 'height_mm' => 50, 'weight_gram' => 2, 'price' => 25000, 'cost_price' => 15000, 'stock' => 300],
                    ['size_label' => '8 x 8 cm', 'width_mm' => 80, 'height_mm' => 80, 'weight_gram' => 4, 'price' => 35000, 'cost_price' => 20000, 'stock' => 150],
                ],
            ],
            [
                'category' => $stikerLabel,
                'name' => 'Sticker Logo Custom',
                'description' => 'Cetak logo brand atau bisnis UMKM Anda dalam bentuk stiker bulat atau kiss-cut.',
                'image_url' => 'https://res.cloudinary.com/z6awjxcp/image/upload/v1794064184/products/defaults/logo-custom/a0a203fc-5520-4fdf-9738-cc5dbc89aa06.svg',
                'variants' => [
                    ['size_label' => 'Bulat Diameter 4 cm', 'width_mm' => 40, 'height_mm' => 40, 'weight_gram' => 1, 'price' => 15000, 'cost_price' => 8000, 'stock' => 800],
                    ['size_label' => 'Bulat Diameter 6 cm', 'width_mm' => 60, 'height_mm' => 60, 'weight_gram' => 2, 'price' => 28000, 'cost_price' => 15000, 'stock' => 400],
                ],
            ],
            [
                'category' => $stikerVinyl,
                'name' => 'Sticker Vinyl Premium',
                'description' => 'Bahan vinyl tebal dengan laminasi glossy/doff pilihan, tahan panas dan tahan air dingin.',
                'image_url' => 'https://res.cloudinary.com/z6awjxcp/image/upload/v1794064187/products/defaults/vinyl-premium/30fe9b01-ea30-4989-8858-a1752cdc79bd.svg',
                'variants' => [
                    ['size_label' => 'A6 (10.5 x 14.8 cm)', 'width_mm' => 105, 'height_mm' => 148, 'weight_gram' => 12, 'price' => 30000, 'cost_price' => 18000, 'stock' => 4],
                ],
            ],
            [
                'category' => $labelKemasan,
                'name' => 'Label Kemasan Kraft',
                'description' => 'Sticker kertas kraft cokelat bergaya vintage natural untuk toples, box kue, dan packaging UMKM.',
                'image_url' => 'https://res.cloudinary.com/z6awjxcp/image/upload/v1794064189/products/defaults/kraft/4a8a62f4-ef32-45b3-9f8d-76b46aaa2dbd.svg',
                'variants' => [
                    ['size_label' => 'Persegi 6 x 6 cm', 'width_mm' => 60, 'height_mm' => 60, 'weight_gram' => 3, 'price' => 12000, 'cost_price' => 6500, 'stock' => 650],
                ],
            ],
            [
                'category' => $stikerHologram,
                'name' => 'Sticker Hologram Pelangi',
                'description' => 'Sticker hologram dengan efek pantulan cahaya spektrum pelangi mewah untuk keamanan & branding.',
                'image_url' => 'https://res.cloudinary.com/z6awjxcp/image/upload/v1794064191/products/defaults/hologram/1cd2f747-56e8-49e0-80f0-5a8004b0fdd0.svg',
                'variants' => [
                    ['size_label' => '5 x 5 cm', 'width_mm' => 50, 'height_mm' => 50, 'weight_gram' => 2, 'price' => 28000, 'cost_price' => 15000, 'stock' => 350],
                ],
            ],
            [
                'category' => $stikerTransparan,
                'name' => 'Sticker Transparan Bening',
                'description' => 'Sticker tembus pandang cocok untuk botol minuman kopi, jus, dan wadah kosmetik bening.',
                'image_url' => 'https://res.cloudinary.com/z6awjxcp/image/upload/v1794064193/products/defaults/transparan/02813e13-b9db-47fc-8c5e-2247c4311a74.svg',
                'variants' => [
                    ['size_label' => '5 x 5 cm', 'width_mm' => 50, 'height_mm' => 50, 'weight_gram' => 2, 'price' => 18000, 'cost_price' => 10000, 'stock' => 700],
                ],
            ],
        ];

        foreach ($products as $seed) {
            $product = Product::firstOrCreate([
                'category_id' => $seed['category']->id,
                'name' => $seed['name'],
            ], [
                'description' => $seed['description'],
                'image_url' => $seed['image_url'],
                'is_active' => true,
            ]);

            foreach ($seed['variants'] as $variant) {
                $product->variants()->firstOrCreate(
                    ['size_label' => $variant['size_label']],
                    $variant
                );
            }

            $hasSeedDefaultImage = $product->image_url
                && str_contains($product->image_url, '/products/defaults/');

            if (! $product->image_url || $hasSeedDefaultImage) {
                $product->update(['image_url' => $seed['image_url']]);
            }

            $product->designTemplates()->firstOrCreate([
                'name' => 'Template Default ' . $product->name,
                'image_url' => $seed['image_url'],
            ], [
                'is_active' => true,
            ]);
        }
    }
}
