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

        if (empty($agents)) {
            $this->warn('No agents matched.');
            return self::FAILURE;
        }

        $force  = (bool) $this->option('force');
        $ran    = $skipped = $failed = 0;

        $this->line('');
        $this->line('<fg=cyan>TechGeekStudio Agent Runner v3.0</>');
        $this->line('<fg=gray>' . str_repeat('─', 50) . '</>');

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

        $this->line('<fg=gray>' . str_repeat('─', 50) . '</>');
        $this->line("  Ran: {$ran}  Skipped: {$skipped}  Failed: {$failed}");
        $this->line('');

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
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
