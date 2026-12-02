<?php

namespace App\Agents;

use App\Models\Blog;
use App\Models\SeoAlert;
use App\Services\EventBus;
use Illuminate\Support\Facades\Http;

/**
 * Development department manager.
 *
 * Owns the one thing no other agent watches: whether shipping still works.
 *
 * On 2026-08-23 nineteen published posts sat live as empty shells and the
 * deploy pipeline had been failing intermittently for days. Every agent in the
 * fleet reported healthy throughout, because they all measure the application
 * and none of them measured the pipeline that puts the application in front of
 * people.
 *
 * The core check is deploy freshness: content published but not yet built is
 * the symptom that a broken pipeline actually produces. It needs no CI
 * credentials and cannot be fooled by a workflow that reports success while
 * uploading nothing.
 *
 * Read-only. Section 24 is explicit that an agent may not deploy production
 * code, so this reports and escalates rather than triggering builds.
 */
class DevelopmentManagerAgent extends DepartmentManagerAgent
{
    protected function key(): string { return 'development_manager'; }

    protected function department(): string { return 'development'; }

    private const SITE = 'https://techgeekstudio.com';

    /** Content newer than the build by more than this means shipping is stuck. */
    private const STALE_HOURS = 26;

    protected function run(): AgentResult
    {
        // The base class handles team health; this department has no staff yet,
        // so run the pipeline checks directly rather than skipping.
        $findings = $this->checkDeployFreshness();

        foreach ($findings as $f) {
            $f['severity'] === 'critical'
                ? $this->error("{$f['title']} — {$f['detail']}")
                : $this->warning("{$f['title']} — {$f['detail']}");
        }

        foreach ($this->kpis() as $label => $value) {
            $this->info("KPI {$label}: {$value}");
        }

        foreach (array_filter($findings, fn ($f) => $f['severity'] === 'critical') as $f) {
            $this->raiseOnce($f);
        }

        return AgentResult::success(
            $findings
                ? sprintf('%d pipeline finding(s)', count($findings))
                : 'Shipping pipeline healthy',
            ['findings' => $findings, 'kpis' => $this->kpis()],
        );
    }

    /**
     * Has anything been published that the live site has not been rebuilt for?
     *
     * Compares the newest published post against the Last-Modified of the
     * deployed homepage. A rebuild rewrites every page, so the homepage is a
     * reliable stand-in for "when did we last ship".
     */
    private function checkDeployFreshness(): array
    {
        $newest = Blog::where('status', 'published')->max('published_at');

        if (! $newest) {
            return [];
        }

        try {
            $res = Http::timeout(20)->withHeaders(['Cache-Control' => 'no-cache'])->head(self::SITE . '/');
        } catch (\Throwable $e) {
            return [[
                'check' => 'deploy_freshness', 'severity' => 'critical',
                'title' => 'Site unreachable',
                'detail' => mb_substr($e->getMessage(), 0, 140),
            ]];
        }

        $lastMod = $res->header('Last-Modified');

        if (! $lastMod) {
            // Not a fault worth alerting on — some hosts omit it.
            return [];
        }

        $built     = \Illuminate\Support\Carbon::parse($lastMod);
        $published = \Illuminate\Support\Carbon::parse($newest);

        if ($published->lte($built)) {
            return [];
        }

        // abs(): Carbon 3 returns a signed diff, and reading it unsigned is
        // what left the whole fleet dead for 96 days.
        $behind = (int) abs($built->diffInHours($published));

        if ($behind < self::STALE_HOURS) {
            return [];
        }

        return [[
            'check'    => 'deploy_freshness',
            'severity' => 'critical',
            'title'    => 'Published content has not shipped',
            'detail'   => sprintf(
                'newest post is %dh newer than the deployed build (post %s, build %s) — the deploy pipeline is not completing',
                $behind, $published->toDateTimeString(), $built->toDateTimeString(),
            ),
        ]];
    }

    protected function kpis(): array
    {
        $published = Blog::where('status', 'published');

        return [
            'published posts'        => (clone $published)->count(),
            'critical site alerts'   => SeoAlert::where('resolved', false)->where('severity', 'critical')->count(),
            'unresolved alerts'      => SeoAlert::where('resolved', false)->count(),
            'tasks completed (7d)'   => $this->tasksCompleted(),
        ];
    }

    private function raiseOnce(array $finding): void
    {
        $marker = storage_path('app/dev-pipeline-alert');

        if (is_file($marker) && date('Y-m-d', filemtime($marker)) === now()->toDateString()) {
            return;
        }

        EventBus::emit('DEPLOYMENT_FAILED', $finding, null, 'critical', $this->key());
        @touch($marker);
    }
}
