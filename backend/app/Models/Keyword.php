<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Keyword extends Model
{
    protected $fillable = [
        'user_id', 'keyword', 'target_url', 'search_volume', 'difficulty', 'status',
        'planned_title', 'intent', 'cta', 'secondary_keywords', 'calendar_rank',
    ];

    protected $casts = [
        'calendar_rank' => 'integer',
    ];

    /** The editorial brief passed to the article writer, empty when there is none. */
    public function brief(): array
    {
        return array_filter([
            'title'     => $this->planned_title,
            'intent'    => $this->intent,
            'cta'       => $this->cta,
            'secondary' => $this->secondary_keywords,
        ]);
    }

    public function rankings(): HasMany
    {
        return $this->hasMany(KeywordRanking::class)->orderByDesc('checked_at');
    }

    public function latestRanking(): HasOne
    {
        return $this->hasOne(KeywordRanking::class)->latestOfMany('checked_at');
    }
}
