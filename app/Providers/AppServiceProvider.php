<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        Gate::define('view', fn (User $user, User $target) => $user->id === $target->id);
        Gate::define('update', fn (User $user, User $target) => $user->id === $target->id);
    }
}
