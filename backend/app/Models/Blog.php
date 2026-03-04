<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Blog extends Model
{
    protected $fillable = [
        'slug', 'title', 'excerpt', 'content', 'featured_image',
        'author_id', 'category_id', 'target_keyword', 'seo_title',
        'seo_description', 'canonical_url', 'schema_markup', 'tags',
        'reading_time', 'word_count', 'ai_generated', 'ai_tone_score',
        'status', 'scheduled_at', 'published_at',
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
