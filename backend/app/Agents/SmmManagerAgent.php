<?php

namespace App\Agents;

use App\Models\SocialPost;

/**
 * Social media department manager.
 *
 * Engagement rate leads over post count. Publishing more into silence is not
 * progress, and a department measured on volume will reliably produce volume.
 */
class SmmManagerAgent extends DepartmentManagerAgent
{
    protected function key(): string { return 'smm_manager'; }

    protected function department(): string { return 'social'; }

    protected function kpis(): array
    {
        $recent = SocialPost::where('created_at', '>=', now()->subDays(30));
        $posted = (clone $recent)->where('status', 'posted');
        $count  = (clone $posted)->count();

        return [
            'posted (30d)'        => $count,
            'scheduled ahead'     => SocialPost::where('status', 'scheduled')
                                        ->where('scheduled_at', '>=', now())->count(),
            'failed (30d)'        => (clone $recent)->where('status', 'failed')->count(),
            'total clicks (30d)'  => (int) (clone $posted)->sum('clicks'),
            'avg engagement rate' => $count ? round((float) (clone $posted)->avg('engagement_rate'), 2) : 0,
            'tasks completed (7d)' => $this->tasksCompleted(),
        ];
    }
}
