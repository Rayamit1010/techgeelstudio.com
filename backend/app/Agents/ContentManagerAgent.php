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
            // ai_tone_score counts AI-TELL PENALTY POINTS: 0 is perfect, higher
            // is worse. The inherited "< 0.6 is bad" rule flagged the 97 posts
            // scoring exactly 0 — every clean post on the site — as failures.
            'machine-sounding (>=6)' => (clone $published)->where('ai_tone_score', '>=', 6)->count(),
            'tasks completed (7d)'   => $this->tasksCompleted(),
        ];
    }
}
