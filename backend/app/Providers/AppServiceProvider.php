<?php

namespace App\Providers;

use App\Listeners\DkimSigningListener;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Mail\Events\MessageSending;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        // Point password-reset links to the frontend, not the API server
        ResetPassword::createUrlUsing(function ($user, string $token) {
            $frontend = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'https://techgeekstudio.com')), '/');
            return "{$frontend}/reset-password?token={$token}&email=" . urlencode($user->email);
        });

        // DKIM-sign every outgoing email so it passes spam filters
        Event::listen(MessageSending::class, DkimSigningListener::class);
    }
}
