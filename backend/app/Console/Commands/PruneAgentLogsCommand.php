<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

/**
 * Trim agent_logs to a retention window.
 *
 * The table had grown to 34,310 rows / 11.5 MB by 2026-09-11, accumulating
 * ~1,600 rows a day since 16 May with nothing ever removing a row. That is the
 * same unbounded-growth problem that let laravel.log reach 75 MB, and it has
 * the same practical cost: the volume makes the table slow to query exactly
 * when you are digging through it to diagnose something.
 *
 * Severity decides retention, because the rows are not equally useful. Routine
 * `info` chatter ("Agent started", "Skipped: nothing to do") is worthless after
 * a fortnight. Warnings and errors are the ones worth having months later when
 * asking "how long has this been broken?" — a question that came up repeatedly
 * during the 2026-09-11 sweep and was answerable only because old rows happened
 * to still be there.
 */
class PruneAgentLogsCommand extends Command
{
    protected $signature = 'agents:prune-logs
                            {--info-days=14 : Keep info rows this many days}
                            {--issue-days=90 : Keep warning/error rows this many days}
                            {--dry-run : Report what would be deleted without deleting}';

    protected $description = 'Prune old agent_logs rows, keeping warnings and errors longer than info';

    public function handle(): int
    {
        $infoDays  = max(1, (int) $this->option('info-days'));
        $issueDays = max(1, (int) $this->option('issue-days'));
        $dry       = (bool) $this->option('dry-run');

        if ($issueDays < $infoDays) {
            $this->error('--issue-days must be >= --info-days; warnings are more valuable than info, not less.');

            return self::FAILURE;
        }

        $before = DB::table('agent_logs')->count();

        $infoQuery = DB::table('agent_logs')
            ->where('level', 'info')
            ->where('created_at', '<', now()->subDays($infoDays));

        $issueQuery = DB::table('agent_logs')
            ->whereNotIn('level', ['info'])
            ->where('created_at', '<', now()->subDays($issueDays));

        $infoCount  = (clone $infoQuery)->count();
        $issueCount = (clone $issueQuery)->count();

        $this->line(sprintf('  agent_logs: %d rows', $before));
        $this->line(sprintf('  info older than %dd      : %d', $infoDays, $infoCount));
        $this->line(sprintf('  warn/error older than %dd: %d', $issueDays, $issueCount));

        if ($dry) {
            $this->info(sprintf('  dry run — would delete %d, leaving %d',
                $infoCount + $issueCount, $before - $infoCount - $issueCount));

            return self::SUCCESS;
        }

        // Delete in chunks. A single unbounded DELETE on a large table holds
        // locks long enough to stall the agent run that is writing to it.
        $deleted = 0;
        foreach ([$infoQuery, $issueQuery] as $q) {
            do {
                $n = (clone $q)->limit(2000)->delete();
                $deleted += $n;
            } while ($n > 0);
        }

        $after = DB::table('agent_logs')->count();
        $this->info(sprintf('  deleted %d row(s); %d remain', $deleted, $after));

        return self::SUCCESS;
    }
}
