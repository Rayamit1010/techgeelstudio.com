<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\SeoAlert;
use App\Services\SearchConsoleService;

/**
 * SEO department manager.
 *
 * Reports what the department is accountable for — visibility — rather than
 * how busy it was. Clicks lead because they are the only figure that is a
 * visit: measured 2026-08-23 the site had 1,601 impressions and 7 clicks, and
 * any summary opening with impressions made that look like progress.
 */
class SeoManagerAgent extends DepartmentManagerAgent
{
    protected function key(): string { return 'seo_manager'; }

    protected function department(): string { return 'seo'; }

    protected function kpis(): array
    {
        $gsc = app(SearchConsoleService::class);

        $kpis = [
            'unresolved critical alerts' => SeoAlert::where('resolved', false)->where('severity', 'critical')->count(),
            'published pages'            => Blog::where('status', 'published')->count(),
            'tasks completed (7d)'       => $this->tasksCompleted(),
        ];

        if ($gsc->status() !== SearchConsoleService::OK) {
            // Say it plainly. An SEO department that cannot see its own
            // rankings is not a department reporting good news.
            $kpis['search visibility'] = 'UNAVAILABLE — ' . ($gsc->lastError() ?? 'not connected');

            return $kpis;
        }

        $t = $gsc->totals(now()->subDays(30)->toDateString(), now()->subDays(3)->toDateString());

        if ($t === null) {
            $kpis['search visibility'] = 'UNAVAILABLE — ' . ($gsc->lastError() ?? 'totals request failed');

            return $kpis;
        }

        return array_merge([
            'clicks (30d)'      => $t['clicks'],
            'impressions (30d)' => $t['impressions'],
            'avg position'      => $t['impressions'] > 0 ? round($t['position'], 1) : 'unavailable (no impressions)',
        ], $kpis);
    }
}
