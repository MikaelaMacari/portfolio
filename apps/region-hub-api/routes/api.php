<?php

use App\Http\Controllers\CountryController;
use App\Http\Controllers\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

Route::middleware('cache.headers:public;max_age=3600;etag')->group(function () {
    Route::get('/countries', [CountryController::class, 'index']);
    Route::get('/countries/{country:slug}', [CountryController::class, 'show']);
});
