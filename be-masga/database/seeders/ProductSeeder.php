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
        $stikerDieCut = Category::create([
            'name' => 'Stiker Die Cut',
            'slug' => 'stiker-die-cut',
        ]);

        $stikerLabel = Category::create([
            'name' => 'Stiker Label',
            'slug' => 'stiker-label',
        ]);

        $stikerVinyl = Category::create([
            'name' => 'Stiker Vinyl',
            'slug' => 'stiker-vinyl',
        ]);

        $labelKemasan = Category::create([
            'name' => 'Label Kemasan',
            'slug' => 'label-kemasan',
        ]);

        $stikerHologram = Category::create([
            'name' => 'Stiker Hologram',
            'slug' => 'stiker-hologram',
        ]);

        $stikerTransparan = Category::create([
            'name' => 'Stiker Transparan',
            'slug' => 'stiker-transparan',
        ]);

        // Create products matching the MOCK_PRODUCTS structure
        // Note: products table does not have 'slug' column, only: id, category_id, name, description, image_url, low_stock_threshold, is_active, timestamps
        Product::create([
            'category_id' => $stikerDieCut->id,
            'name' => 'Sticker Die Cut Astronaut',
            'description' => 'Sticker die cut presisi dengan bahan vinyl waterproof anti luntur dan tahan goresan.',
            'is_active' => true,
        ]);

        Product::create([
            'category_id' => $stikerLabel->id,
            'name' => 'Sticker Logo Custom',
            'description' => 'Cetak logo brand atau bisnis UMKM Anda dalam bentuk stiker bulat atau kiss-cut.',
            'is_active' => true,
        ]);

        Product::create([
            'category_id' => $stikerVinyl->id,
            'name' => 'Sticker Vinyl Premium',
            'description' => 'Bahan vinyl tebal dengan laminasi glossy/doff pilihan, tahan panas dan tahan air dingin.',
            'is_active' => true,
        ]);

        Product::create([
            'category_id' => $labelKemasan->id,
            'name' => 'Label Kemasan Kraft',
            'description' => 'Sticker kertas kraft cokelat bergaya vintage natural untuk toples, box kue, dan packaging UMKM.',
            'is_active' => true,
        ]);

        Product::create([
            'category_id' => $stikerHologram->id,
            'name' => 'Sticker Hologram Pelangi',
            'description' => 'Sticker hologram dengan efek pantulan cahaya spektrum pelangi mewah untuk keamanan & branding.',
            'is_active' => true,
        ]);

        Product::create([
            'category_id' => $stikerTransparan->id,
            'name' => 'Sticker Transparan Bening',
            'description' => 'Sticker tembus pandang cocok untuk botol minuman kopi, jus, dan wadah kosmetik bening.',
            'is_active' => true,
        ]);
    }
}