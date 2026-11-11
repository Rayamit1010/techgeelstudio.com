<?php

namespace App\Console\Commands;

use App\Models\AgentEvent;
use App\Models\AgentRun;
use App\Models\AgentTask;
use App\Models\AiUsage;
use App\Models\Lead;
use App\Models\SeoAlert;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

/**
 * One daily email answering "what happened, and what needs me?".
 *
 * Deliberately not a dashboard of everything. agents:health covers fleet
 * liveness and agents:cost covers spend; this exists to put the few things a
 * human must act on in front of them, and to say plainly when there is
 * nothing — a report that always looks busy stops being read.
 *
 * Contains no LLM call. Prose generated from these numbers would add cost and
 * a chance of misdescribing them, and the numbers are the point.
 */
class ExecutiveReportCommand extends Command
{
    protected $signature = 'agents:daily-report
                            {--send    : Email the report to the admin address}
                            {--days=1  : Reporting window in days}';

    protected $description = 'Daily executive summary: what the fleet did, what failed, what needs a human';

    public function handle(): int
    {
        $days  = max(1, (int) $this->option('days'));
        $since = now()->subDays($days);

        $report = $this->build($since, $days);

        $this->line($report);

        if ($this->option('send')) {
            $to = config('services.admin.email');

            try {
                Mail::raw($report, fn ($m) => $m->to($to)
                    ->subject('TechGeekStudio — daily AI operations report'));
                $this->info("Emailed to {$to}");
            } catch (\Throwable $e) {
                $this->error('Could not send: ' . $e->getMessage());

                return self::FAILURE;
            }
        }

        return self::SUCCESS;
    }

    private function build(\DateTimeInterface $since, int $days): string
    {
        $l = [];
        $l[] = 'TechGeekStudio — AI operations, last ' . ($days === 1 ? '24 hours' : "{$days} days");
        $l[] = str_repeat('=', 62);
        $l[] = '';

        // ── Things that need a person ──────────────────────────────────────
        $escalated = AgentTask::where('status', AgentTask::ESCALATED)
            ->where('updated_at', '>=', $since)->get();

        $awaiting = AgentTask::where('approval_required', true)
            ->whereNull('approved_at')
            ->whereNotIn('status', AgentTask::TERMINAL)->get();

        $l[] = 'NEEDS YOU';
        $l[] = str_repeat('-', 62);

        if ($escalated->isEmpty() && $awaiting->isEmpty()) {
            $l[] = '  Nothing. No escalations, nothing waiting on approval.';
        } else {
            foreach ($awaiting as $t) {
                $l[] = "  [APPROVAL] {$t->objective}";
                $l[] = "             waiting since {$t->created_at->diffForHumans()}";
            }
            foreach ($escalated as $t) {
                $l[] = "  [ESCALATED] {$t->objective}";
                $l[] = '              ' . mb_substr((string) $t->error, 0, 140);
            }
        }
        $l[] = '';

        // ── Fleet ──────────────────────────────────────────────────────────
        $failing = AgentRun::where('enabled', true)->where('last_status', 'failed')->get();
        $enabled = AgentRun::where('enabled', true)->count();

        $l[] = 'FLEET';
        $l[] = str_repeat('-', 62);
        $l[] = "  {$enabled} agent(s) enabled, " . $failing->count() . ' reporting failure';
        foreach ($failing as $a) {
            $l[] = "    {$a->agent_key}: " . mb_substr((string) $a->last_summary, 0, 110);
        }
        $l[] = '';

        // ── Work ───────────────────────────────────────────────────────────
        $done = AgentTask::where('status', AgentTask::COMPLETED)->where('completed_at', '>=', $since)->count();
        $open = AgentTask::whereNotIn('status', AgentTask::TERMINAL)->count();
        $events = AgentEvent::where('created_at', '>=', $since)
            ->select('name', DB::raw('COUNT(*) c'))->groupBy('name')->pluck('c', 'name');

        $l[] = 'WORK';
        $l[] = str_repeat('-', 62);
        $l[] = "  {$done} task(s) completed, {$open} still open";

        if ($events->isEmpty()) {
            $l[] = '  No events raised.';
        } else {
            foreach ($events as $name => $count) {
                $l[] = sprintf('  %-20s %d', $name, $count);
            }
        }
        $l[] = '';

        // ── Money ──────────────────────────────────────────────────────────
        $spend   = AiUsage::where('created_at', '>=', $since)->sum('estimated_cost_usd');
        $calls   = AiUsage::where('created_at', '>=', $since)->where('provider', '!=', 'cache')->count();
        $failed  = AiUsage::where('created_at', '>=', $since)->where('success', false)->count();
        $monthly = AiUsage::spentThisMonth();
        $cap     = (float) config('ai.budget.monthly_usd', 0);

        $l[] = 'AI SPEND';
        $l[] = str_repeat('-', 62);
        $l[] = sprintf('  $%.4f across %d call(s)%s', $spend, $calls, $failed ? ", {$failed} failed" : '');
        $l[] = sprintf('  month to date: $%.4f%s', $monthly, $cap > 0 ? sprintf(' of $%.2f', $cap) : '');
        $l[] = '';

        // ── Business ───────────────────────────────────────────────────────
        $windowLen = max(1, (int) round(now()->diffInDays($since)));
        $prevFrom  = (clone $since)->modify("-{$windowLen} days");

        $newLeads = Lead::prospects()->where('created_at', '>=', $since)->count();
        $prevLeads = Lead::prospects()->whereBetween('created_at', [$prevFrom, $since])->count();
        $urgent   = Lead::prospects()->where('priority', 'urgent')->where('status', 'new')->count();
        $views    = (int) DB::table('page_views')->where('day', '>=', $since->format('Y-m-d'))->sum('views');
        $prevViews = (int) DB::table('page_views')
            ->whereBetween('day', [$prevFrom->format('Y-m-d'), $since->format('Y-m-d')])->sum('views');
        $alerts   = SeoAlert::where('resolved', false)->where('severity', 'critical')->count();

        $l[] = 'BUSINESS';
        $l[] = str_repeat('-', 62);
        $l[] = '  new leads      : ' . $this->withTrend($newLeads, $prevLeads)
             . ($urgent ? "  ({$urgent} urgent, unworked)" : '');
        $l[] = '  page views     : ' . $this->withTrend($views, $prevViews);
        $l[] = "  critical SEO   : {$alerts} unresolved";

        // Saying this out loud beats a cheerful zero. Nothing else in the
        // report distinguishes "no enquiries" from "the form is broken".
        if ($newLeads === 0) {
            $l[] = '';
            $l[] = '  No enquiries in this window. If that is unexpected, check the';
            $l[] = '  contact form and that mail is being delivered.';
        }

        $l = array_merge($l, $this->searchSection());

        $l[] = '';
        $l[] = str_repeat('=', 62);
        $l[] = 'Detail: php artisan agents:health | agents:cost | agents:events --status';

        return implode("\n", $l);
    }


    /**
     * Render a number with its change against the previous equal-length period.
     *
     * A level on its own does not support a decision. "7 clicks" reads the same
     * whether it is the best week on record or a collapse; "7 clicks (+2)" does
     * not. Every figure in this report that can move gets a comparison.
     */
    private function withTrend(int $now, int $before, string $unit = ''): string
    {
        $delta = $now - $before;
        $u     = $unit ? " {$unit}" : '';

        if ($before === 0 && $now === 0) {
            return "0{$u} (unchanged)";
        }

        if ($delta === 0) {
            return "{$now}{$u} (unchanged)";
        }

        // Percentage is meaningless off a zero base — say "from zero" instead
        // of dividing by it.
        $pct = $before === 0
            ? 'from zero'
            : sprintf('%+d%%', (int) round($delta / $before * 100));

        return sprintf('%s%s (%+d, %s)', number_format($now), $u, $delta, $pct);
    }

    /**
     * Search visibility, from Search Console.
     *
     * Reports clicks first because that is the only number that is a visit.
     * Impressions without clicks look like progress and are not: measured on
     * 2026-08-23, the site had 1,247 impressions and zero clicks across 90
     * days, and every summary that led with impressions made that look fine.
     */
    private function searchSection(): array
    {
        $gsc = app(\App\Services\SearchConsoleService::class);

        $l   = ['', 'SEARCH VISIBILITY', str_repeat('-', 62)];

        if ($gsc->status() !== \App\Services\SearchConsoleService::OK) {
            $l[] = '  Search Console unavailable: ' . ($gsc->lastError() ?? 'not configured');

            return $l;
        }

        $today = now()->toImmutable();
        $weekStart = $today->subDays(9)->toDateString();
        $quarterStart = $today->subDays(93)->toDateString();
        $periodEnd = $today->subDays(3)->toDateString();

        $wT = $gsc->totals($weekStart, $periodEnd);
        if ($wT === null) {
            $l[] = '  Search Console data unavailable: ' . ($gsc->lastError() ?? 'weekly totals request failed');

            return $l;
        }

        $qT = $gsc->totals($quarterStart, $periodEnd);
        if ($qT === null) {
            $l[] = '  Search Console data unavailable: ' . ($gsc->lastError() ?? '90-day totals request failed');

            return $l;
        }

        $quarter = $gsc->searchAnalytics($quarterStart, $periodEnd, ['query'], 500);
        $prevWeek = $gsc->totals($today->subDays(16)->toDateString(), $today->subDays(10)->toDateString());

        $wClicks = $wT['clicks']; $wImpr = $wT['impressions'];
        $qClicks = $qT['clicks']; $qImpr = $qT['impressions'];

        if ($prevWeek === null) {
            $l[] = sprintf('  last 7 days : clicks %d, impressions %d (comparison unavailable)', $wClicks, $wImpr);
        } else {
            $l[] = '  last 7 days : clicks ' . $this->withTrend($wClicks, $prevWeek['clicks'])
                 . ', impressions ' . $this->withTrend($wImpr, $prevWeek['impressions']);
        }

        $l[] = sprintf('  last 90 days: %d click(s), %s impression(s)', $qClicks, number_format($qImpr));
        if ($quarter === null) {
            $l[] = '  Query breakdown unavailable.';
        } else {
            $nearPageOne = count(array_filter($quarter, fn ($r) => ($r['position'] ?? 999) > 10 && ($r['position'] ?? 999) <= 20));
            $onPageOne = count(array_filter($quarter, fn ($r) => ($r['position'] ?? 999) <= 10));

            $l[] = sprintf('  tracked queries: %d; on page 1: %d; within reach (11-20): %d', count($quarter), $onPageOne, $nearPageOne);
        }

        $l[] = $qImpr > 0
            ? sprintf('  avg position: %.0f over 90 days', $qT['position'])
            : '  avg position: unavailable (no impressions)';

        if ($qImpr > 0 && ($qClicks / $qImpr) < 0.01) {
            $l[] = '';
            $l[] = sprintf('  %d click(s) from %s impressions is a %.2f%% click-through rate.',
                $qClicks, number_format($qImpr), $qClicks / $qImpr * 100);
            $l[] = '  The site is being shown too low to be chosen.';
        }

        return $l;
    }
}

