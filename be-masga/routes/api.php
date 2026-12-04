<?php

use App\Http\Controllers\AddressController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DiscountRuleController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\StockAlertController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\DesignFileController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\OrderHistoryController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes (No Authentication Required)
|--------------------------------------------------------------------------
*/
Route::post('register', [AuthController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);
Route::post('admin/login', [AuthController::class, 'adminLogin']);
Route::post('auth/google', [AuthController::class, 'googleLogin']);
Route::post('password/forgot', [PasswordResetController::class, 'sendCode'])->middleware('throttle:3,1');
Route::post('password/reset', [PasswordResetController::class, 'reset'])->middleware('throttle:10,1');

/*
|--------------------------------------------------------------------------
| Public Catalog Routes (Beranda & Katalog Produk)
|--------------------------------------------------------------------------
*/
Route::get('home', [HomeController::class, 'index']);
Route::get('categories', [ProductController::class, 'categories']);
Route::get('products', [ProductController::class, 'index']);
Route::get('products/{id}', [ProductController::class, 'show'])->whereNumber('id');

// Status Toko Publik (Fitur Toko Libur PPL-14)
Route::get('store/status', [\App\Http\Controllers\StoreHolidayController::class, 'status']);
Route::get('store-settings/holiday', [\App\Http\Controllers\StoreHolidayController::class, 'status']);
Route::get('store/checkout-config', [\App\Http\Controllers\Admin\StoreConfigurationController::class, 'publicCheckout']);

/*
|--------------------------------------------------------------------------
| Payment Notification Routes (Midtrans Webhook - No Authentication Required)
|--------------------------------------------------------------------------
*/
Route::post('payment/notification', [PaymentController::class, 'notification']);
Route::get('payment/status/{orderNumber}', [PaymentController::class, 'status']);

/*
|--------------------------------------------------------------------------
| Protected Routes (Requires Sanctum Authentication)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Customer order history (paginated, filterable by status and order number).
    Route::get('orders', [OrderHistoryController::class, 'index']);

    // Auth
    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('user', fn (Request $request) => $request->user());

    /*
    |------------------------------------------------------------------
    | Profile Routes
    |------------------------------------------------------------------
    */
    Route::prefix('profile')->group(function () {
        Route::get('/', [ProfileController::class, 'show']);
        Route::put('/', [ProfileController::class, 'update']);
        Route::post('/photo', [ProfileController::class, 'uploadPhoto']);
        Route::delete('/photo', [ProfileController::class, 'deletePhoto']);
        Route::post('/send-verification', [ProfileController::class, 'sendVerificationEmail']);
        Route::post('/verify-email', [ProfileController::class, 'verifyEmail']);
    });

    /*
    |------------------------------------------------------------------
    | Address Routes
    |------------------------------------------------------------------
    */
    Route::prefix('addresses')->group(function () {
        Route::get('/', [AddressController::class, 'index']);
        Route::post('/', [AddressController::class, 'store']);
        Route::get('/{id}', [AddressController::class, 'show']);
        Route::put('/{id}', [AddressController::class, 'update']);
        Route::delete('/{id}', [AddressController::class, 'destroy']);
        Route::patch('/{id}/set-default', [AddressController::class, 'setDefault']);
    });

    /*
    |------------------------------------------------------------------
    | Cart Routes
    |------------------------------------------------------------------
    */
    Route::prefix('cart')->group(function () {
        Route::get('/', [CartController::class, 'index']);
        Route::post('/', [CartController::class, 'store']);
        Route::get('/{id}', [CartController::class, 'show'])->whereNumber('id');
        Route::put('/{id}', [CartController::class, 'update'])->whereNumber('id');
        Route::delete('/{id}', [CartController::class, 'destroy'])->whereNumber('id');
        Route::delete('/', [CartController::class, 'clear']);
    });

    /*
    |------------------------------------------------------------------
    | Checkout Routes
    |------------------------------------------------------------------
    */
    Route::prefix('checkout')->group(function () {
        Route::post('/', [CheckoutController::class, 'store'])->middleware('store.open');
        Route::get('/', [CheckoutController::class, 'index']);
        Route::get('/{id}', [CheckoutController::class, 'show'])->whereNumber('id');
        Route::post('/shipping-cost', [CheckoutController::class, 'shippingCost']);
        Route::post('/{id}/note', [CheckoutController::class, 'addNote'])->whereNumber('id');
        Route::get('/{id}/payment', [CheckoutController::class, 'payment'])->whereNumber('id');
        Route::post('/{id}/cancel', [CheckoutController::class, 'cancel'])->whereNumber('id');
        Route::post('/{id}/complete', [CheckoutController::class, 'complete'])->whereNumber('id');
    });

    /*
    |------------------------------------------------------------------
    | Custom Design File Routes
    |------------------------------------------------------------------
    */
    Route::prefix('design-files')->group(function () {
        Route::post('/', [DesignFileController::class, 'store']);
        Route::get('/{id}', [DesignFileController::class, 'show'])->whereNumber('id');
        Route::delete('/{id}', [DesignFileController::class, 'destroy'])->whereNumber('id');
    });

    // Promo Code Validation (authenticated user)
    Route::post('promo-codes/validate', [\App\Http\Controllers\PromoCodeController::class, 'validate']);

    /*
    |------------------------------------------------------------------
    | Customer Notification Routes
    |------------------------------------------------------------------
    */
    Route::prefix('notifications')->group(function () {
        Route::get('/', [\App\Http\Controllers\NotificationController::class, 'index']);
        Route::get('/unread-count', [\App\Http\Controllers\NotificationController::class, 'unreadCount']);
        Route::patch('/{id}/read', [\App\Http\Controllers\NotificationController::class, 'markAsRead'])->whereNumber('id');
        Route::patch('/read-all', [\App\Http\Controllers\NotificationController::class, 'markAllAsRead']);
    });
});

/*
|--------------------------------------------------------------------------
| Admin Routes (Requires Sanctum Authentication + penjual role)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // Customer directory and transaction history (PPL-20).
    Route::get('customers', [CustomerController::class, 'index']);
    Route::get('customers/{id}', [CustomerController::class, 'show'])->whereNumber('id');

    // Dashboard penjualan admin.
    Route::get('dashboard/sales', [\App\Http\Controllers\Admin\SalesDashboardController::class, 'index']);

    /*
    |------------------------------------------------------------------
    | Product Management Routes
    |------------------------------------------------------------------
    */
    Route::get('products/stats', [AdminProductController::class, 'stats']);
    Route::get('products', [AdminProductController::class, 'index']);
    Route::post('products', [AdminProductController::class, 'store']);

    Route::get('products/{id}', [AdminProductController::class, 'show'])->whereNumber('id');
    Route::put('products/{id}', [AdminProductController::class, 'update'])->whereNumber('id');
    Route::patch('products/{id}', [AdminProductController::class, 'update'])->whereNumber('id');
    Route::delete('products/{id}', [AdminProductController::class, 'destroy'])->whereNumber('id');
    Route::patch('products/{id}/toggle-active', [AdminProductController::class, 'toggleActive'])->whereNumber('id');

    Route::post('products/{id}/image', [AdminProductController::class, 'uploadImage'])->whereNumber('id');
    Route::delete('products/{id}/image', [AdminProductController::class, 'deleteImage'])->whereNumber('id');
    Route::post('products/{id}/gallery-images', [AdminProductController::class, 'uploadGalleryImages'])->whereNumber('id');
    Route::patch('products/{id}/set-catalog-image', [AdminProductController::class, 'setCatalogImage'])->whereNumber('id');

    Route::post('products/{id}/variants', [AdminProductController::class, 'storeVariant'])->whereNumber('id');
    Route::put('products/{id}/variants/{variantId}', [AdminProductController::class, 'updateVariant'])
        ->whereNumber(['id', 'variantId']);
    Route::patch('products/{id}/variants/{variantId}', [AdminProductController::class, 'updateVariant'])
        ->whereNumber(['id', 'variantId']);
    Route::delete('products/{id}/variants/{variantId}', [AdminProductController::class, 'destroyVariant'])
        ->whereNumber(['id', 'variantId']);
    Route::patch('products/{id}/variants/{variantId}/stock', [AdminProductController::class, 'updateVariantStock'])
        ->whereNumber(['id', 'variantId']);
    Route::patch('products/{id}/variants/{variantId}/restock', [AdminProductController::class, 'restockVariant'])
        ->whereNumber(['id', 'variantId']);

    Route::post('products/{id}/design-templates', [AdminProductController::class, 'storeTemplate'])->whereNumber('id');
    Route::put('products/{id}/design-templates/{templateId}', [AdminProductController::class, 'updateTemplate'])
        ->whereNumber(['id', 'templateId']);
    Route::patch('products/{id}/design-templates/{templateId}', [AdminProductController::class, 'updateTemplate'])
        ->whereNumber(['id', 'templateId']);
    Route::delete('products/{id}/design-templates/{templateId}', [AdminProductController::class, 'destroyTemplate'])
        ->whereNumber(['id', 'templateId']);

    /*
    |------------------------------------------------------------------
    | Category Management Routes
    |------------------------------------------------------------------
    */
    Route::get('categories', [AdminCategoryController::class, 'index']);
    Route::post('categories', [AdminCategoryController::class, 'store']);
    Route::put('categories/{id}', [AdminCategoryController::class, 'update'])->whereNumber('id');
    Route::patch('categories/{id}', [AdminCategoryController::class, 'update'])->whereNumber('id');
    Route::delete('categories/{id}', [AdminCategoryController::class, 'destroy']);

    /*
    |------------------------------------------------------------------
    | Stock Alert Routes (Peringatan Stok Menipis)
    |------------------------------------------------------------------
    */
    Route::get('stock-alerts', [StockAlertController::class, 'index']);
    Route::patch('stock-alerts/{id}/read', [StockAlertController::class, 'markRead'])->whereNumber('id');
    Route::patch('stock-alerts/read-all', [StockAlertController::class, 'markAllRead']);

    /*
    |------------------------------------------------------------------
    | Automatic Discount Rules Routes (PPL-18: Diskon Otomatis)
    |------------------------------------------------------------------
    */
    Route::get('products/{productId}/discount-rules', [DiscountRuleController::class, 'index'])->whereNumber('productId');
    Route::post('products/{productId}/discount-rules', [DiscountRuleController::class, 'store'])->whereNumber('productId');
    Route::get('discount-rules', [DiscountRuleController::class, 'all']);
    Route::get('discount-rules/{id}', [DiscountRuleController::class, 'show'])->whereNumber('id');
    Route::put('discount-rules/{id}', [DiscountRuleController::class, 'update'])->whereNumber('id');
    Route::patch('discount-rules/{id}', [DiscountRuleController::class, 'update'])->whereNumber('id');
    Route::delete('discount-rules/{id}', [DiscountRuleController::class, 'destroy'])->whereNumber('id');
    Route::patch('discount-rules/{id}/toggle-active', [DiscountRuleController::class, 'toggleActive'])->whereNumber('id');

    // Discount Rule Usage Logs
    Route::get('discount-rules/{id}/usage-logs', [\App\Http\Controllers\Admin\DiscountRuleController::class, 'usageLogs'])->whereNumber('id');

    // Promo Code Management
    Route::get('promo-codes', [\App\Http\Controllers\Admin\PromoCodeController::class, 'index']);
    Route::post('promo-codes', [\App\Http\Controllers\Admin\PromoCodeController::class, 'store']);
    Route::get('promo-codes/{id}', [\App\Http\Controllers\Admin\PromoCodeController::class, 'show'])->whereNumber('id');
    Route::put('promo-codes/{id}', [\App\Http\Controllers\Admin\PromoCodeController::class, 'update'])->whereNumber('id');
    Route::patch('promo-codes/{id}', [\App\Http\Controllers\Admin\PromoCodeController::class, 'update'])->whereNumber('id');
    Route::delete('promo-codes/{id}', [\App\Http\Controllers\Admin\PromoCodeController::class, 'destroy'])->whereNumber('id');
    Route::patch('promo-codes/{id}/toggle-active', [\App\Http\Controllers\Admin\PromoCodeController::class, 'toggleActive'])->whereNumber('id');

    /*
    |------------------------------------------------------------------
    | Order Management & Auto-Cancel Routes
    |------------------------------------------------------------------
    */
    Route::get('orders', [\App\Http\Controllers\Admin\OrderController::class, 'index']);
    Route::get('orders/auto-cancel-stats', [\App\Http\Controllers\Admin\OrderController::class, 'autoCancelStats']);
    Route::post('orders/cancel-expired', [\App\Http\Controllers\Admin\OrderController::class, 'cancelExpired']);
    Route::post('orders/{id}/email', [\App\Http\Controllers\Admin\NotificationController::class, 'sendCustomerEmail'])->whereNumber('id');
    Route::get('orders/{id}', [\App\Http\Controllers\Admin\OrderController::class, 'show'])->whereNumber('id');
    Route::patch('orders/{id}/status', [\App\Http\Controllers\Admin\OrderController::class, 'updateStatus'])->whereNumber('id');
    Route::post('orders/{id}/cancel', [\App\Http\Controllers\Admin\OrderController::class, 'cancel'])->whereNumber('id');
    Route::get('store-settings/auto-cancel', [\App\Http\Controllers\Admin\OrderController::class, 'getAutoCancelSetting']);
    Route::put('store-settings/auto-cancel', [\App\Http\Controllers\Admin\OrderController::class, 'updateAutoCancelSetting']);
    Route::get('store-settings/configuration', [\App\Http\Controllers\Admin\StoreConfigurationController::class, 'show']);
    Route::put('store-settings/configuration', [\App\Http\Controllers\Admin\StoreConfigurationController::class, 'update']);

    /*
    |------------------------------------------------------------------
    | Store Holiday Management Routes (Fitur Toko Libur PPL-14)
    |------------------------------------------------------------------
    */
    Route::prefix('store-settings/holiday')->group(function () {
        Route::get('/', [\App\Http\Controllers\Admin\StoreHolidayController::class, 'show']);
        Route::put('/', [\App\Http\Controllers\Admin\StoreHolidayController::class, 'update']);
        Route::patch('/', [\App\Http\Controllers\Admin\StoreHolidayController::class, 'update']);
        Route::post('/toggle', [\App\Http\Controllers\Admin\StoreHolidayController::class, 'toggle']);
    });

    /*
    |------------------------------------------------------------------
    | Admin Notification & Email Dispatch Routes
    |------------------------------------------------------------------
    */
    Route::prefix('notifications')->group(function () {
        Route::get('/incoming-orders', [\App\Http\Controllers\Admin\NotificationController::class, 'incomingOrders']);
        Route::get('/incoming-orders/unread-count', [\App\Http\Controllers\Admin\NotificationController::class, 'incomingUnreadCount']);
        Route::patch('/incoming-orders/read-all', [\App\Http\Controllers\Admin\NotificationController::class, 'markAllIncomingAsRead']);
        Route::patch('/incoming-orders/{id}/read', [\App\Http\Controllers\Admin\NotificationController::class, 'markIncomingAsRead'])->whereNumber('id');
        Route::get('/', [\App\Http\Controllers\Admin\NotificationController::class, 'index']);
        Route::get('/stats', [\App\Http\Controllers\Admin\NotificationController::class, 'stats']);
        Route::post('/{id}/resend', [\App\Http\Controllers\Admin\NotificationController::class, 'resend'])->whereNumber('id');
    });
});
