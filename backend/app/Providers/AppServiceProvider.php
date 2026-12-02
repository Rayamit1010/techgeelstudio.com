<?php

namespace App\Providers;

use App\Listeners\DkimSigningListener;
use App\Listeners\ThrottleOutgoingMail;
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

        // Optional app signing; the SMTP provider normally signs after processing
        Event::listen(MessageSending::class, DkimSigningListener::class);

        // Space out sends. 17 agents mail independently, and a burst in one
        // agents:run cycle earned a "421 4.4.2 timeout exceeded" from
        // Hostinger that silently lost a report. See ThrottleOutgoingMail.
        Event::listen(MessageSending::class, ThrottleOutgoingMail::class);
    }
}
