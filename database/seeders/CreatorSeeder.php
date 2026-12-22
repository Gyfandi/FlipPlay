<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => env('CREATOR_EMAIL', 'creator@flipplay.test')]);
        $creator->name = env('CREATOR_NAME', 'FlipPlay Creator');
        $creator->password = Hash::make(env('CREATOR_PASSWORD', 'Creator123!'));
        $creator->forceFill(['role' => 'creator'])->save();
    }
}
