<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Blog extends Model
{
    /**
     * Announce publication and review however they happen.
     *
     * Posts are published by the autopilot, the scheduled-post command, the
     * dashboard and the SEO tools. Hanging this off the model means the image,
     * on-page SEO and social agents hear about every one of them - including a
     * fifth path added later - instead of polling hourly to find out.
     */
    protected static function booted(): void
    {
        $announce = function (self $blog): void {
            $event = match ($blog->status) {
                'published' => 'BLOG_PUBLISHED',
                'ai_review' => 'CONTENT_READY',
                default     => null,
            };

            if (! $event) {
                return;
            }

            try {
                \App\Services\EventBus::emit($event, [
                    'blog_id' => $blog->id,
                    'slug'    => $blog->slug,
                    'title'   => $blog->title,
                ], null, 'info', 'blog_model');
            } catch (\Throwable $e) {
                // Saving the post is what matters; a bus failure must not undo it.
                \Illuminate\Support\Facades\Log::error("{$event} emit failed", ['blog_id' => $blog->id, 'error' => $e->getMessage()]);
            }
        };

        static::saving(function (self $blog): void {
            if (! $blog->ai_generated) {
                return;
            }
            $meta = is_array($blog->schema_markup) ? $blog->schema_markup : [];
            $reviewed = ($meta['quality_passed'] ?? null) === true
                && is_string($meta['quality_revision'] ?? null)
                && hash_equals($meta['quality_revision'], $blog->editorialRevision());
            if ($blog->status === 'ai_review' && ! $reviewed && isset($meta['quality_revision'])) {
                unset($meta['quality_revision'], $meta['quality_passed']);
                $blog->schema_markup = $meta;
            }
            if (! $blog->isDirty('status') || ! in_array($blog->status, ['scheduled', 'published'], true)) {
                return;
            }
            if (! $reviewed) {
                throw \Illuminate\Validation\ValidationException::withMessages(['status' => 'Editorial QA must pass for this exact article revision before scheduling or publishing.']);
            }
            if (! app(\App\Services\ImageGenerationService::class)->hasPublicCover((string) $blog->featured_image)) {
                throw \Illuminate\Validation\ValidationException::withMessages(['featured_image' => 'A publicly accessible featured image is required before scheduling or publishing.']);
            }
        });

        static::created($announce);
        static::updated(function (self $blog) use ($announce) {
            if ($blog->wasChanged('status')) {
                $announce($blog);
            }
        });
    }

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
        'pruned_at',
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
        'pruned_at' => 'datetime',
        'schema_markup' => 'array',
        'tags'          => 'array',
        'ai_generated'  => 'boolean',
        'ai_tone_score' => 'float',
        'scheduled_at'  => 'datetime',
        'published_at'  => 'datetime',
    ];

    public function editorialRevision(): string
    {
        return hash('sha256', serialize(array_map(fn (string $field): string => (string) $this->{$field}, [
            'slug', 'title', 'content', 'excerpt', 'target_keyword', 'seo_title', 'seo_description', 'featured_image',
        ])));
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(BlogCategory::class);
    }
}
