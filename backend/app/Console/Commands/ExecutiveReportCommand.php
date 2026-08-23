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
        $calls   = AiUsage::where('created_at', '>=', $since)->count();
        $failed  = AiUsage::where('created_at', '>=', $since)->where('success', false)->count();
        $monthly = AiUsage::spentThisMonth();
        $cap     = (float) config('ai.budget.monthly_usd', 0);

        $l[] = 'AI SPEND';
        $l[] = str_repeat('-', 62);
        $l[] = sprintf('  $%.4f across %d call(s)%s', $spend, $calls, $failed ? ", {$failed} failed" : '');
        $l[] = sprintf('  month to date: $%.4f%s', $monthly, $cap > 0 ? sprintf(' of $%.2f', $cap) : '');
        $l[] = '';

        // ── Business ───────────────────────────────────────────────────────
        $newLeads = Lead::where('created_at', '>=', $since)->count();
        $urgent   = Lead::where('priority', 'urgent')->where('status', 'new')->count();
        $views    = (int) DB::table('page_views')->where('day', '>=', $since->format('Y-m-d'))->sum('views');
        $alerts   = SeoAlert::where('resolved', false)->where('severity', 'critical')->count();

        $l[] = 'BUSINESS';
        $l[] = str_repeat('-', 62);
        $l[] = "  new leads      : {$newLeads}" . ($urgent ? "  ({$urgent} urgent, unworked)" : '');
        $l[] = "  page views     : {$views}";
        $l[] = "  critical SEO   : {$alerts} unresolved";

        // Saying this out loud beats a cheerful zero. Nothing else in the
        // report distinguishes "no enquiries" from "the form is broken".
        if ($newLeads === 0) {
            $l[] = '';
            $l[] = '  No enquiries in this window. If that is unexpected, check the';
            $l[] = '  contact form and that mail is being delivered.';
        }

        $l[] = '';
        $l[] = str_repeat('=', 62);
        $l[] = 'Detail: php artisan agents:health | agents:cost | agents:events --status';

        return implode("\n", $l);
    }
}
