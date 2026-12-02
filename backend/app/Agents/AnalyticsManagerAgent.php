<?php

namespace App\Agents;

use App\Models\Lead;
use Illuminate\Support\Facades\DB;

/**
 * Analytics department manager.
 *
 * Carries the conversion figure the rest of the company is judged on, from
 * first-party data rather than a third-party tag: visits, enquiries, and the
 * rate between them. The rate is the point — traffic without conversion and
 * conversion without traffic are different problems with different fixes.
 */
class AnalyticsManagerAgent extends DepartmentManagerAgent
{
    protected function key(): string { return 'analytics_manager'; }

    protected function department(): string { return 'analytics'; }

    protected function kpis(): array
    {
        $since = now()->subDays(30)->format('Y-m-d');

        $views = (int) DB::table('page_views')->where('day', '>=', $since)->sum('views');
        $leads = Lead::prospects()->where('created_at', '>=', now()->subDays(30))->count();

        return [
            'page views (30d)'   => $views,
            'leads (30d)'        => $leads,
            // Guarded: a zero-traffic month must not divide by zero, and
            // "0.00%" would imply we measured a rate we could not measure.
            'visit -> lead rate' => $views > 0 ? round($leads / $views * 100, 2) . '%' : 'no traffic to measure',
            'referring hosts'    => (int) DB::table('page_views')->where('day', '>=', $since)
                                        ->whereNotNull('referrer_host')->distinct()->count('referrer_host'),
            'tasks completed (7d)' => $this->tasksCompleted(),
        ];
    }
}

