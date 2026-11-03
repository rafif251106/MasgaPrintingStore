<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'message' => 'Masga Printing Store API is running',
        'status' => 'success',
        'documentation' => url('/api-documentation.html'),
    ]);
});
