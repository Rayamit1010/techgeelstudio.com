<?php

namespace App\Agents;

use App\Models\Blog;

/**
 * Content department manager.
 *
 * Production volume is the easy number and the least meaningful one, so it
 * sits beside the quality measures that decide whether the volume was worth
 * publishing: thin posts, missing metadata, and machine-sounding tone.
 */
class ContentManagerAgent extends DepartmentManagerAgent
{
    protected function key(): string { return 'content_manager'; }

    protected function department(): string { return 'content'; }

    protected function kpis(): array
    {
        $published = Blog::where('status', 'published');

        return [
            'published total'        => (clone $published)->count(),
            'published (30d)'        => (clone $published)->where('published_at', '>=', now()->subDays(30))->count(),
            'thin (<300 words)'      => (clone $published)->where('word_count', '<', 300)->count(),
            'missing meta title'     => (clone $published)->where(fn ($q) => $q->whereNull('seo_title')->orWhere('seo_title', ''))->count(),
            'missing meta desc'      => (clone $published)->where(fn ($q) => $q->whereNull('seo_description')->orWhere('seo_description', ''))->count(),
            'low tone score (<0.6)'  => (clone $published)->where('ai_generated', true)->where('ai_tone_score', '<', 0.6)->count(),
            'tasks completed (7d)'   => $this->tasksCompleted(),
        ];
    }
}
