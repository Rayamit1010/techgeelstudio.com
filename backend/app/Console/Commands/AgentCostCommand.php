<?php

namespace App\Console\Commands;

use App\Models\AiUsage;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * What the AI fleet is costing.
 *
 * There was no answer to that question at all until 2026-08-22, when image_seo
 * failed 19 of 20 blogs on an exhausted quota. Spend was invisible: the first
 * signal that anything was wrong was an agent silently not working.
 */
class AgentCostCommand extends Command
{
    protected $signature = 'agents:cost
                            {--days=7  : Days of history to summarise}
                            {--alert   : Email when a budget window crosses its warning threshold}';

    protected $description = 'Report AI spend by agent and provider, and warn before a budget ceiling is hit';

    public function handle(): int
    {
        $days    = max(1, (int) $this->option('days'));
        $since   = now()->subDays($days)->startOfDay();

        $today   = AiUsage::spentToday();
        $month   = AiUsage::spentThisMonth();
        $dayCap  = (float) config('ai.budget.daily_usd', 0);
        $monCap  = (float) config('ai.budget.monthly_usd', 0);

        $this->line('');
        $this->info('AI spend');
        $this->line(str_repeat('─', 62));
        $this->line(sprintf('  Today        $%8.4f%s', $today, $this->capNote($today, $dayCap)));
        $this->line(sprintf('  This month   $%8.4f%s', $month, $this->capNote($month, $monCap)));
        $this->line('');

        $rows = AiUsage::where('created_at', '>=', $since)
            ->select('agent_key', DB::raw('COUNT(*) as calls'), DB::raw('SUM(total_tokens) as tokens'),
                     DB::raw('SUM(estimated_cost_usd) as cost'), DB::raw('SUM(success = 0) as failures'))
            ->groupBy('agent_key')->orderByDesc('cost')->get();

        if ($rows->isEmpty()) {
            $this->warn("  No AI calls recorded in the last {$days} day(s).");

            return self::SUCCESS;
        }

        $this->info("By agent — last {$days} day(s)");
        $this->line(str_repeat('─', 62));
        $this->table(
            ['Agent', 'Calls', 'Tokens', 'Cost USD', 'Failed'],
            $rows->map(fn ($r) => [
                $r->agent_key ?: '(not an agent)',
                number_format((int) $r->calls),
                number_format((int) $r->tokens),
                sprintf('%.4f', (float) $r->cost),
                (int) $r->failures ?: '-',
            ])->all(),
        );

        $byProvider = AiUsage::where('created_at', '>=', $since)
            ->select('provider', DB::raw('COUNT(*) as calls'), DB::raw('SUM(estimated_cost_usd) as cost'),
                     DB::raw('SUM(success = 0) as failures'))
            ->groupBy('provider')->orderByDesc('cost')->get();

        $this->info('By provider');
        $this->line(str_repeat('─', 62));
        $this->table(
            ['Provider', 'Calls', 'Cost USD', 'Failed'],
            $byProvider->map(fn ($r) => [
                $r->provider,
                number_format((int) $r->calls),
                sprintf('%.4f', (float) $r->cost),
                (int) $r->failures ?: '-',
            ])->all(),
        );

        // Say so out loud rather than reporting a total that quietly excludes them.
        $unpriced = AiUsage::where('created_at', '>=', $since)->where('cost_known', false)->count();
        if ($unpriced > 0) {
            $this->warn("  {$unpriced} call(s) used a model with no price in config/ai.php — the totals above exclude them.");
        }

        if ($this->option('alert')) {
            $this->maybeAlert($today, $dayCap, $month, $monCap);
        }

        return self::SUCCESS;
    }

    private function capNote(float $spent, float $cap): string
    {
        if ($cap <= 0) {
            return '   (no ceiling set)';
        }

        $pct = $spent / $cap * 100;

        return sprintf('   of $%.2f  (%.0f%%)%s', $cap, $pct, $pct >= 100 ? '  ** CALLS ARE BEING REFUSED **' : '');
    }

    /** One mail when a window crosses its warning line, not one per run. */
    private function maybeAlert(float $today, float $dayCap, float $month, float $monCap): void
    {
        $warnAt   = (float) config('ai.budget.warn_at', 0.8);
        $breaches = [];

        if ($dayCap > 0 && $today >= $dayCap * $warnAt) {
            $breaches[] = sprintf('Daily: $%.4f of $%.2f (%.0f%%)', $today, $dayCap, $today / $dayCap * 100);
        }

        if ($monCap > 0 && $month >= $monCap * $warnAt) {
            $breaches[] = sprintf('Monthly: $%.4f of $%.2f (%.0f%%)', $month, $monCap, $month / $monCap * 100);
        }

        if (! $breaches) {
            return;
        }

        $marker = storage_path('app/ai-budget-last-alert');
        if (is_file($marker) && (time() - filemtime($marker)) < 12 * 3600) {
            $this->line('  (budget warning suppressed — already sent within 12h)');

            return;
        }

        $to   = config('services.admin.email');
        $body = "AI spend is approaching its ceiling.\n\n" . implode("\n", $breaches)
              . "\n\nWhen a ceiling is reached, AI calls are refused until the window rolls over"
              . " and agents will start skipping.\n\nRaise it in .env.production"
              . " (AI_BUDGET_DAILY_USD / AI_BUDGET_MONTHLY_USD) or let it reset.\n\n"
              . "Detail: php artisan agents:cost --days=7\n";

        try {
            Mail::raw($body, fn ($m) => $m->to($to)->subject('TechGeekStudio — AI budget warning'));
            @touch($marker);
            $this->warn('  Budget warning emailed to ' . $to);
        } catch (\Throwable $e) {
            $this->error('  Could not send budget warning: ' . $e->getMessage());
        }
    }
}
