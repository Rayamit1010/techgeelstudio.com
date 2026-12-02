<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PortfolioItem extends Model
{
    protected $fillable = [
        'slug', 'title', 'client_name', 'industry', 'service_type',
        'duration', 'results_metrics', 'thumbnail', 'hero_image',
        'challenge', 'strategy', 'execution', 'results_detail',
        'testimonial', 'tags', 'seo_title', 'seo_description',
        'sort_order', 'status', 'is_illustrative',
    ];

    protected $casts = [
        'results_metrics' => 'array',
        'testimonial'     => 'array',
        'tags'            => 'array',
        'is_illustrative' => 'boolean',
    ];
}
