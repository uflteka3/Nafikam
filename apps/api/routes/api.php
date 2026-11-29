<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'service' => 'NAFIKAM API',
    'status' => 'ok',
    'version' => '0.1.0',
]));
