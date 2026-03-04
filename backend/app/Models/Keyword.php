<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Keyword extends Model
{
    protected $fillable = [
        'user_id', 'keyword', 'target_url', 'search_volume', 'difficulty', 'status',
    ];

    public function rankings(): HasMany
    {
        return $this->hasMany(KeywordRanking::class)->orderByDesc('checked_at');
    }

    public function latestRanking(): HasOne
    {
        return $this->hasOne(KeywordRanking::class)->latestOfMany('checked_at');
    }
}
