<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
|--------------------------------------------------------------------------
| Scheduled Console Tasks (Auto-Cancel Order Engine)
|--------------------------------------------------------------------------
| Memindai dan membatalkan pesanan yang belum dibayar secara berkala
| setiap menit agar resource dan kuota promo segera terbebas kembali.
*/
Schedule::command('orders:cancel-expired --limit=200')
    ->everyMinute()
    ->withoutOverlapping(10)
    ->runInBackground();

