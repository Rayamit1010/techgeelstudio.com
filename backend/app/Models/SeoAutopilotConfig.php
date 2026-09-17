<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SeoAutopilotConfig extends Model
{
    protected $fillable = [
        'user_id',
        'enabled',
        'blogs_per_day',
        'publish_days',
        'auto_publish',
        'content_tone',
        'seed_keyword',
        'last_daily_run_at',
        'last_weekly_run_at',
        'last_run_result',
    ];

    protected $casts = [
        'enabled'            => 'boolean',
        'auto_publish'       => 'boolean',
        'blogs_per_day'      => 'integer',
        'last_daily_run_at'  => 'datetime',
        'last_weekly_run_at' => 'datetime',
        'last_run_result'    => 'array',
        'publish_days'       => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
