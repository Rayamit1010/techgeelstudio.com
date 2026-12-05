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
Schedule::command('mail:process-rules')->everyFiveMinutes()->withoutOverlapping(4);

// Creative renders use the database queue. Shared Hostinger has no persistent
// worker, so drain a bounded batch from the existing scheduler tick instead.
Schedule::command('queue:work database --stop-when-empty --max-time=45 --tries=3')
    ->everyMinute()->withoutOverlapping(1);

// Keep connected Meta Pages/Instagram accounts healthy for guarded automation.
Schedule::command('meta:sync-accounts')->everyFifteenMinutes()->withoutOverlapping(5);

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
$agentPass = Schedule::command('agents:run')->everyFiveMinutes()->withoutOverlapping(4);
$agentPass->after(fn () => \App\Support\ScheduledAgentHeartbeat::record($agentPass->exitCode === 0));

// Per-agent monitor stays on the local scheduler. The external smoke monitor
// checks the scheduled-pass heartbeat, so a stopped scheduler does not also
// silence the only check. The heartbeat does not replace per-agent checks.
Schedule::command('agents:health')->hourly()->withoutOverlapping(5);

// ── Housekeeping ──────────────────────────────────────────────────────────────
// agent_logs grew to 34,310 rows / 11.5 MB by 2026-09-11 at ~1,600 rows a day
// since May, with nothing ever deleting one — the same unbounded growth that
// let laravel.log reach 75 MB. Warnings and errors are kept far longer than
// info because "how long has this been broken?" is a question that actually
// gets asked, and it is only answerable if the old rows are still there.
Schedule::command('agents:prune-logs')->dailyAt('04:20')->withoutOverlapping(10);

// Public verification and provider receipts are separate from editorial publishing.
Schedule::command('seo:indexnow-verified')->hourlyAt(35)->withoutOverlapping(10);
