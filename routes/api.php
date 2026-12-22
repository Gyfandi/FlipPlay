<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\UserCollectionController;
use Illuminate\Support\Facades\Route;

// Public authentication routes.
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
});

// Public catalogue read endpoints (existing Modul 4 API).
Route::get('media', [MediaController::class, 'index']);
Route::get('media/{medium}', [MediaController::class, 'show'])->whereNumber('medium');

// Authenticated routes. JWT must be supplied as Authorization: Bearer <token>.
Route::middleware('auth:api')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // A user may manage their own collection only.
    Route::get('users/{user}/collection', [UserCollectionController::class, 'index'])
        ->middleware('can:view,user');
    Route::post('users/{user}/collection/{media}', [UserCollectionController::class, 'store'])
        ->middleware('can:update,user');
    Route::delete('users/{user}/collection/{media}', [UserCollectionController::class, 'destroy'])
        ->middleware('can:update,user');

    // Creator Studio: every CRUD endpoint requires the creator role.
    Route::prefix('creator/studio')->name('creator.studio.')
        ->middleware('role:creator')->group(function () {
            Route::apiResource('media', MediaController::class);
        });
});
