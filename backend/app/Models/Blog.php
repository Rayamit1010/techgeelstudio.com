<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Blog extends Model
{
    /**
     * Keep seo_title inside VARCHAR(60) deliberately rather than by accident.
     *
     * MySQL is not in strict mode here, so an over-length title was silently
     * chopped at 60 characters on insert. That cut "| TechGeekStudio" down to
     * "| TechGeekStudi", which the frontend's brand-stripping regex could no
     * longer match - so the layout's "%s | TechGeekStudio" template appended
     * the brand a second time and six posts shipped double-branded titles.
     *
     * A mutator covers every write path, including the ones that never called
     * truncateSeoTitle.
     */
    public function setSeoTitleAttribute(?string $value): void
    {
        $this->attributes['seo_title'] = $value === null
            ? null
            : \App\Services\HumanToneContentService::truncateSeoTitle($value);
    }

    protected $fillable = [
        'slug', 'title', 'excerpt', 'content', 'featured_image',
        'author_id', 'category_id', 'target_keyword', 'seo_title',
        'seo_description', 'canonical_url', 'schema_markup', 'tags',
        'reading_time', 'word_count', 'ai_generated', 'ai_tone_score',
        'status', 'scheduled_at', 'published_at',
        // Written by OnPageSeoFixAgent::recalculateScore(). Omitting it here
        // made update(['seo_score' => ...]) a silent no-op: Laravel's
        // mass-assignment guard drops non-fillable keys WITHOUT error, so
        // the score was discarded on every blog on every run and nothing
        // ever surfaced a problem.
        'seo_score',
    ];

    protected $casts = [
        'schema_markup' => 'array',
        'tags'          => 'array',
        'ai_generated'  => 'boolean',
        'ai_tone_score' => 'float',
        'scheduled_at'  => 'datetime',
        'published_at'  => 'datetime',
    ];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class);
    }
}
