<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    protected $fillable = [
        'slug', 'page_name', 'content_sections', 'seo_title',
        'seo_description', 'og_image', 'is_published',
    ];

    protected $casts = [
        'content_sections' => 'array',
        'is_published'     => 'boolean',
    ];
}
