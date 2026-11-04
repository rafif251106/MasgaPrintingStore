<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AddressController;

/*
|--------------------------------------------------------------------------
| Public Routes (No Authentication Required)
|--------------------------------------------------------------------------
*/
Route::post('register', [AuthController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);
Route::post('admin/login', [AuthController::class, 'adminLogin']);
Route::post('auth/google', [AuthController::class, 'googleLogin']);

/*
|--------------------------------------------------------------------------
| Protected Routes (Requires Sanctum Authentication)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('user', fn(Request $request) => $request->user());

    /*
    |------------------------------------------------------------------
    | Profile Routes
    |------------------------------------------------------------------
    */
    Route::prefix('profile')->group(function () {
        Route::get('/',                      [ProfileController::class, 'show']);
        Route::put('/',                      [ProfileController::class, 'update']);
        Route::post('/photo',                [ProfileController::class, 'uploadPhoto']);
        Route::delete('/photo',              [ProfileController::class, 'deletePhoto']);
        Route::post('/send-verification',    [ProfileController::class, 'sendVerificationEmail']);
        Route::post('/verify-email',         [ProfileController::class, 'verifyEmail']);
    });

    /*
    |------------------------------------------------------------------
    | Address Routes
    |------------------------------------------------------------------
    */
    Route::prefix('addresses')->group(function () {
        Route::get('/',              [AddressController::class, 'index']);
        Route::post('/',             [AddressController::class, 'store']);
        Route::get('/{id}',          [AddressController::class, 'show']);
        Route::put('/{id}',          [AddressController::class, 'update']);
        Route::delete('/{id}',       [AddressController::class, 'destroy']);
        Route::patch('/{id}/set-default', [AddressController::class, 'setDefault']);
    });
});
