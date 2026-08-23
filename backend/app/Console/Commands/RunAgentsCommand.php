<?php

namespace App\Console\Commands;

use App\Agents\BaseAgent;
use Illuminate\Console\Command;

/**
 * php artisan agents:run              — run all enabled + due agents
 * php artisan agents:run --key=lead_nurture,invoice_collection  — run specific keys
 * php artisan agents:run --force      — bypass cooldown check (for manual runs)
 * php artisan agents:run --list       — show registry without running
 */
class RunAgentsCommand extends Command
{
    protected $signature = 'agents:run
        {--no-digest : Send each agent email separately instead of one digest}
                            {--key=     : Comma-separated agent keys to run (default: all)}
                            {--force    : Bypass cooldown check}
                            {--list     : List registered agents without running}';

    protected $description = 'Run one or all autonomous AI agents';

    public function handle(): int
    {
        if ($this->option('list')) {
            return $this->listAgents();
        }

        $keys = $this->option('key')
            ? array_map('trim', explode(',', $this->option('key')))
            : [];

        $agents = $keys
            ? BaseAgent::only($keys)
            : BaseAgent::all();

        // Drain the event bus on the same tick as the agents.
        //
        // This host has hPanel-managed cron only - no supervisor, no long-lived
        // worker - so a separate schedule would mean asking the owner to add
        // another entry by hand. Riding the existing 5-minute tick makes the
        // bus live with no new infrastructure, at the cost of up to 5 minutes
        // of latency, which is well inside what any event here needs.
        if (! $keys) {
            $this->tickEventBus();
        }

        if (empty($agents)) {
            $this->warn('No agents matched.');
            return self::FAILURE;
        }

        $force  = (bool) $this->option('force');
        $ran    = $skipped = $failed = 0;

        $this->line('');
        $this->line('<fg=cyan>TechGeekStudio Agent Runner v3.0</>');
        $this->line('<fg=gray>' . str_repeat('─', 50) . '</>');

        // Collect every agent email into ONE digest for this cycle rather than
        // firing up to 19 separate messages. See AgentMailDigest.
        $digest = ! $this->option('no-digest');
        if ($digest) {
            \App\Support\AgentMailDigest::start();
        }

        try {

        foreach ($agents as $agent) {
            // Force mode: temporarily inject via reflection so cooldown is bypassed
            $result = $force
                ? $this->forceRun($agent)
                : $agent->execute();

            $icon  = $result->success ? '<fg=green>✓</>' : '<fg=red>✗</>';
            $color = $result->success ? 'green' : 'red';

            $this->line(sprintf(
                '  %s <fg=%s>%-32s</> %s',
                $icon,
                $color,
                $agent->getRecord()?->agent_key ?? '?',
                $result->summary
            ));

            if (str_starts_with($result->summary, 'Skipped')) {
                $skipped++;
            } elseif ($result->success) {
                $ran++;
            } else {
                $failed++;
            }
        }

        } finally {
            // finally: a crash mid-cycle must not leave collection switched on,
            // or the next HTTP request's mail would vanish into a dead digest.
            if ($digest) {
                $this->sendDigest();
            }
        }

        $this->line('<fg=gray>' . str_repeat('─', 50) . '</>');
        $this->line("  Ran: {$ran}  Skipped: {$skipped}  Failed: {$failed}");
        $this->line('');

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }

    /** Send the one combined report, if any agent produced mail. */
    private function sendDigest(): void
    {
        $messages = \App\Support\AgentMailDigest::flush();
        if (! $messages) {
            return;
        }

        $to = config('services.admin.email') ?: config('mail.from.address');
        $cc = config('services.admin.cc_email');
        $body = \App\Support\AgentMailDigest::compose($messages);

        try {
            \Illuminate\Support\Facades\Mail::raw($body, function ($m) use ($to, $cc, $messages) {
                $m->to($to)->subject('Agent digest — ' . count($messages) . ' report(s)');
                if ($cc && strcasecmp($cc, (string) $to) !== 0) {
                    $m->cc($cc);
                }
            });
            $this->line(sprintf('  <fg=cyan>Digest sent: %d report(s) in one email</>', count($messages)));
        } catch (\Throwable $e) {
            // Log rather than swallow: a lost digest means lost agent output.
            \Illuminate\Support\Facades\Log::error('[agents:run] digest send failed', [
                'error' => $e->getMessage(), 'reports' => count($messages),
            ]);
            $this->error('Digest send failed (logged): ' . $e->getMessage());
        }
    }

    private function forceRun(\App\Agents\BaseAgent $agent): \App\Agents\AgentResult
    {
        // Access protected execute() method — we need to force last_run_at reset
        // Simplest approach: set last_run_at to null so isDue() returns true
        $record = $agent->getRecord();
        if ($record) {
            $record->update(['last_run_at' => null]);
        }

        $result = $agent->execute();

        return $result;
    }


    /**
     * Move the queue forward: re-queue elapsed backoffs, unblock satisfied
     * dependencies, then route new events into tasks.
     *
     * Deliberately quiet unless something happened — this runs every 5 minutes
     * and the output is read by a human scanning for problems.
     */
    private function tickEventBus(): void
    {
        try {
            $moved = (new \App\Services\TaskEngine())->tick();
            $bus   = (new \App\Services\EventBus())->dispatchPending();

            $notes = [];
            if ($moved['requeued'])  { $notes[] = "{$moved['requeued']} retry(s) re-queued"; }
            if ($moved['unblocked']) { $notes[] = "{$moved['unblocked']} unblocked"; }
            if ($bus['processed'])   { $notes[] = "{$bus['processed']} event(s) -> {$bus['tasks']} task(s)"; }

            if ($notes) {
                $this->line('  bus: ' . implode(', ', $notes));
            }
        } catch (\Throwable $e) {
            // The bus must never stop the agents from running.
            $this->warn('  bus tick failed: ' . $e->getMessage());
        }
    }

    private function listAgents(): int
    {
        $agents = BaseAgent::all();

        $this->line('');
        $this->line('<fg=cyan>Registered Agents</>');
        $this->line('');

        $rows = [];
        foreach ($agents as $agent) {
            $record = $agent->getRecord();
            $rows[] = [
                $record?->agent_key ?? '?',
                $record?->enabled ? '<fg=green>ON</>' : '<fg=red>OFF</>',
                $record?->schedule ?? '?',
                $record?->nextRunIn() ?? '?',
                $record?->last_status ?? 'never',
                $record?->run_count ?? 0,
            ];
        }

        $this->table(
            ['Key', 'Enabled', 'Schedule', 'Next Run', 'Last Status', 'Runs'],
            $rows
        );

        return self::SUCCESS;
    }
}
