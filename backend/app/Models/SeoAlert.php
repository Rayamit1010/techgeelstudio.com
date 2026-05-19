<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeoAlert extends Model
{
    protected $fillable = [
        'user_id',
        'type',
        'severity',
        'page_url',
        'message',
        'data',
        'resolved',
    ];

    protected $casts = [
        'data' => 'array',
        'resolved' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
