<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoUserSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::firstOrNew(['email' => env('DEMO_USER_EMAIL', 'user@flipplay.test')]);
        $user->name = env('DEMO_USER_NAME', 'FlipPlay Demo User');
        $user->password = Hash::make(env('DEMO_USER_PASSWORD', 'User123!'));
        $user->forceFill(['role' => 'user'])->save();
    }
}
