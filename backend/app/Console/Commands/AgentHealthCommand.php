<?php

namespace App\Console\Commands;

use App\Mail\AgentHealthAlertMail;
use App\Models\AgentRun;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * Agent health check — the missing alarm.
 *
 * Written because the entire 29-agent fleet stopped on 2026-05-18 and nobody
 * found out for 96 days. Not one alert fired, because nothing was ever
 * "failing": AgentRun::isDue() returned false forever (Carbon 3 signed-diff
 * bug, fixed in 2cd742c) and every agent politely reported "Skipped: cooldown
 * not elapsed". A skip is not an error, so error-based monitoring saw nothing.
 *
 * The lesson this command encodes: ALERT ON SILENCE, NOT ONLY ON ERRORS.
 * An agent that has not run in 3x its own schedule is broken regardless of
 * whether anything threw.
 *
 * Deliberately:
 *  - reports per-agent failures and overdue runs. The external scheduled-pass
 *    heartbeat covers scheduler silence; neither signal replaces the other.
 *  - is strictly READ-ONLY. It never enables, disables, or restarts an agent.
 *    Waking dormant agents that message real clients is a human decision.
 *  - separates "the whole fleet is down" (infrastructure/cron) from "one agent
 *    is stuck" (that agent's problem). Those need opposite responses, and
 *    reporting 29 individual alerts for one dead cron is noise, not signal.
 *
 * Cron (hPanel), hourly:
 *   /opt/alt/php84/usr/bin/php /home/u604181275/domains/techgeekstudio.com/public_html/api/artisan agents:health
 */
class AgentHealthCommand extends Command
{
    protected $signature = 'agents:health
        {--digest : Always send a summary, even when everything is healthy}
        {--dry-run : Print the report, send nothing}';

    protected $description = 'Detect stalled or failing agents and alert a human';

    /** An agent is late once it has missed this many of its own intervals. */
    private const OVERDUE_MULTIPLIER = 3;

    /** Never alert more often than this for the same ongoing problem. */
    private const REALERT_HOURS = 12;

    public function handle(): int
    {
        $agents = AgentRun::where('enabled', true)->orderBy('agent_key')->get();

        if ($agents->isEmpty()) {
            $this->warn('No enabled agents — nothing to monitor.');
            return self::SUCCESS;
        }

        $overdue = [];
        $failing = [];
        $healthy = [];

        foreach ($agents as $a) {
            $cooldown = AgentRun::scheduleToSeconds($a->schedule);
            $limit    = $cooldown * self::OVERDUE_MULTIPLIER;

            // abs(): the same Carbon 3 signed-diff that caused the outage this
            // command exists to catch. Getting it wrong here would make the
            // monitor itself blind.
            $age = $a->last_run_at ? abs(now()->diffInSeconds($a->last_run_at)) : null;

            if ($age === null || $age > $limit) {
                $overdue[] = [
                    'key'      => $a->agent_key,
                    'schedule' => $a->schedule,
                    'last'     => $a->last_run_at ? $a->last_run_at->toDateTimeString() : 'never',
                    'late_by'  => $age === null ? 'never run' : $this->humanise($age - $cooldown),
                ];
            } elseif ($a->last_status === 'failed') {
                $failing[] = ['key' => $a->agent_key, 'summary' => (string) $a->last_summary];
            } else {
                $healthy[] = $a->agent_key;
            }
        }

        // Whole-fleet outage vs individual stalls. 29 separate alerts for one
        // dead cron is noise; one alert naming the real cause is signal.
        $fleetDown = count($overdue) === $agents->count() && $agents->count() > 1;

        $lines = [];
        $lines[] = sprintf('Agents enabled: %d  |  healthy: %d  |  overdue: %d  |  failing: %d',
            $agents->count(), count($healthy), count($overdue), count($failing));

        if ($fleetDown) {
            $lines[] = '';
            $lines[] = '*** EVERY AGENT IS OVERDUE ***';
            $lines[] = 'This is an infrastructure problem, not 29 separate ones.';
            $lines[] = 'Check: is the agents:run cron still registered in hPanel, and is';
            $lines[] = 'AgentRun::isDue() returning true? (A signed Carbon diff silently';
            $lines[] = 'disabled the whole fleet for 96 days in 2026.)';
        }

        // Dry-run is a diagnostic mode: keep the individual keys visible even
        // when the whole fleet is overdue. Production alerts intentionally
        // collapse a fleet-wide outage into one infrastructure signal.
        if ($overdue && (! $fleetDown || $this->option('dry-run'))) {
            $lines[] = '';
            $lines[] = 'OVERDUE:';
            foreach ($overdue as $o) {
                $lines[] = sprintf('  %-28s every %-12s last ran %s (late by %s)',
                    $o['key'], $o['schedule'], $o['last'], $o['late_by']);
            }
        }

        if ($failing) {
            $lines[] = '';
            $lines[] = 'FAILING:';
            foreach ($failing as $f) {
                $lines[] = sprintf('  %-28s %s', $f['key'], $this->failureSummary($f['summary']));
            }
        }

        $report  = implode(PHP_EOL, $lines);
        $problem = $overdue || $failing;

        $this->line($report);

        if ($this->option('dry-run')) {
            $this->comment('--dry-run: no notification sent.');
            return self::SUCCESS;
        }

        if (! $problem && ! $this->option('digest')) {
            return self::SUCCESS;   // healthy and not a digest run — stay quiet
        }

        if ($problem && $this->recentlyAlerted()) {
            $this->comment('Suppressed: already alerted within ' . self::REALERT_HOURS . 'h.');
            return self::SUCCESS;
        }

        return $this->notify($problem, $fleetDown, $report, count($overdue), count($failing))
            ? self::SUCCESS : self::FAILURE;
    }


    /**
     * Keep safe category counts visible even when an event prefix fills the preview.
     * Only the fixed categories emitted by SocialAutoPublishAgent may bypass
     * the preview limit; never append arbitrary exception/provider text.
     */
    private function failureSummary(string $summary): string
    {
        $parts = explode('; failure reasons: ', $summary, 2);
        $category = '(?:provider_unavailable|database_error|application_error)';
        if (count($parts) === 2
            && preg_match('/\A' . $category . '=[0-9]+(?:, ' . $category . '=[0-9]+)*\z/', $parts[1])) {
            return mb_substr($parts[0], 0, 90) . '; failure reasons: ' . $parts[1];
        }

        return mb_substr($summary, 0, 90);
    }

    /** Throttle repeat alerts so an ongoing outage does not become hourly spam. */
    private function recentlyAlerted(): bool
    {
        $key = storage_path('app/agent-health-last-alert');
        if (is_file($key) && (time() - (int) filemtime($key)) < self::REALERT_HOURS * 3600) {
            return true;
        }
        return false;
    }

    private function notify(bool $problem, bool $fleetDown, string $report, int $overdue, int $failing): bool
    {
        $subject = $fleetDown
            ? 'CRITICAL: every TechGeekStudio agent is overdue'
            : ($problem
                ? sprintf('Agent health: %d overdue, %d failing', $overdue, $failing)
                : 'Agent health: all agents healthy');

        $to = config('services.admin.email') ?: config('mail.from.address');
        $cc = config('services.admin.cc_email');

        $dashboardUrl = rtrim((string) config('services.frontend.url'), '/') . '/dashboard/agents';
        $report .= PHP_EOL . PHP_EOL . 'This monitor is read-only — it never starts, stops or restarts an agent.';

        try {
            $mail = Mail::to($to);
            if ($cc && strcasecmp($cc, (string) $to) !== 0) {
                $mail->cc($cc);
            }
            $mail->send(new AgentHealthAlertMail($subject, $report, $dashboardUrl));
            if ($problem) {
                @touch(storage_path('app/agent-health-last-alert'));
            }
            $this->info("Alert sent to {$to}");
            return true;
        } catch (\Throwable $e) {
            // If mail is down the alert must still survive somewhere findable —
            // production SMTP was silently misconfigured for weeks.
            Log::error('[agents:health] alert email failed', ['error' => $e->getMessage(), 'report' => $report]);
            $this->error('Email failed (logged): ' . $e->getMessage());
            return false;
        }
    }

    private function humanise(int $seconds): string
    {
        $seconds = max(0, $seconds);
        if ($seconds < 3600)  return round($seconds / 60) . 'm';
        if ($seconds < 86400) return round($seconds / 3600) . 'h';
        return round($seconds / 86400) . 'd';
    }
}
