<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// NOTE: 'blogs:publish-scheduled' removed — superseded by ContentSchedulerAgent
// which runs every 5 min via agents:run and also queues social posts.

// Email campaigns — process queued campaigns in batches every minute (shared-hosting safe)
Schedule::command('email:process-campaigns')->everyMinute()->withoutOverlapping(5);

// Legacy daily blog generator intentionally left unscheduled.
// SEO Autopilot is now the single source of truth for automated SEO publishing.

// SEO Autopilot — daily at 06:00, weekly on Mondays at 07:00
// withoutOverlapping(10) prevents race condition when two schedule:run processes fire simultaneously
Schedule::command('seo:autopilot --phase=daily')->dailyAt('06:00')->withoutOverlapping(10);
Schedule::command('seo:autopilot --phase=weekly')->weeklyOn(1, '07:00')->withoutOverlapping(10);

// ── Autonomous AI Agents ──────────────────────────────────────────────────────
// Single entry point — agents self-regulate via their own cooldown/isDue() logic.
// Run every 5 minutes so ContentSchedulerAgent (every_5min) gets a timely slot.
// All other agents (30min/hourly/daily/weekly) will simply be skipped when not due.
Schedule::command('agents:run')->everyFiveMinutes()->withoutOverlapping(4);
