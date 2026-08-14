<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Testimonial extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'position', 'company', 'company_logo',
        'quote', 'rating', 'is_illustrative', 'is_published', 'sort_order',
    ];

    protected $casts = [
        'is_illustrative' => 'boolean',
        'is_published'    => 'boolean',
        'rating'          => 'integer',
        'sort_order'      => 'integer',
    ];

    /** Published entries, in display order. */
    public function scopePublished($query)
    {
        return $query->where('is_published', true)
            ->orderBy('sort_order')
            ->orderByDesc('id');
    }
}
