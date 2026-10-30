<?php

namespace App\Console\Commands;

use App\Services\IntegrationHealthService;
use Illuminate\Console\Command;

class IntegrationHealthCommand extends Command
{
    protected $signature = 'integrations:health
        {--probe : Perform read-only network probes for Google, PageSpeed, and production}
        {--strict : Exit non-zero when a blocker remains}';

    protected $description = 'Check SEO integration and production readiness without exposing secrets';

    public function handle(IntegrationHealthService $health): int
    {
        $report = $health->report((bool) $this->option('probe'));
        $this->newLine();
        $this->line('<fg=cyan;options=bold>TechGeekStudio integration readiness</>');
        $this->table(
            ['Integration', 'Status', 'Detail'],
            collect($report['checks'])->map(fn (array $check, string $name) => [
                $name,
                strtoupper($check['status']),
                $check['detail'],
            ])->values()->all(),
        );
        $this->line('Healthy: ' . $report['counts']['healthy'] .
            '  Ready: ' . $report['counts']['ready'] .
            '  Degraded: ' . $report['counts']['degraded'] .
            '  Blocked: ' . $report['counts']['blocked']);

        if ($report['action_required']) {
            $this->newLine();
            $this->warn('Action required:');
            foreach ($report['action_required'] as $action) {
                $this->line('  • ' . $action);
            }
        }

        return $this->option('strict') && $report['counts']['blocked'] > 0
            ? self::FAILURE
            : self::SUCCESS;
    }
}
