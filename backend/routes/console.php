<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Publish scheduled blog posts every minute
Schedule::command('blogs:publish-scheduled')->everyMinute();

// Email campaigns — process queued campaigns in batches every minute (shared-hosting safe)
Schedule::command('email:process-campaigns')->everyMinute()->withoutOverlapping(5);

// Legacy daily blog generator intentionally left unscheduled.
// SEO Autopilot is now the single source of truth for automated SEO publishing.

// SEO Autopilot — daily at 06:00, weekly on Mondays at 07:00
Schedule::command('seo:autopilot --phase=daily')->dailyAt('06:00');
Schedule::command('seo:autopilot --phase=weekly')->weeklyOn(1, '07:00');
