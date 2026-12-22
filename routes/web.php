
<?php

use Illuminate\Support\Facades\Route;
use App\Models\Media;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/media', function () {
    $media = Media::with([
        'animeDetail',
        'mangaDetail',
        'lightNovelDetail',
        'users'
    ])
    ->latest()
    ->get();

    return view('media.index', compact('media'));
});
