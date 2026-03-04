<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KeywordRanking extends Model
{
    protected $fillable = ['keyword_id', 'position', 'checked_at'];

    protected $casts = ['checked_at' => 'datetime'];

    public function keyword(): BelongsTo
    {
        return $this->belongsTo(Keyword::class);
    }
}
