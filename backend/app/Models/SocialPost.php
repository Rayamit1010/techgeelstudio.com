<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SocialPost extends Model
{
    use HasFactory;

    /** Supported platforms */
    public const PLATFORMS = [
        'whatsapp', 'instagram', 'facebook', 'linkedin',
        'gmb', 'reddit', 'twitter', 'youtube', 'threads',
    ];

    /** Lifecycle states */
    public const STATUSES = ['draft', 'scheduled', 'posted', 'failed'];

    protected $fillable = [
        'campaign_id', 'topic', 'niche', 'audience',
        'platform', 'variation',
        'content', 'hashtags', 'keywords', 'cta', 'hook',
        'media_prompt', 'media_url', 'media_type',
        'status', 'scheduled_at', 'posted_at', 'best_time_suggestion',
        'impressions', 'likes', 'comments', 'shares', 'clicks', 'engagement_rate',
        'user_id', 'client_id', 'extra',
    ];

    protected $casts = [
        'hashtags'        => 'array',
        'keywords'        => 'array',
        'extra'           => 'array',
        'scheduled_at'    => 'datetime',
        'posted_at'       => 'datetime',
        'engagement_rate' => 'float',
        'variation'       => 'integer',
        'impressions'     => 'integer',
        'likes'           => 'integer',
        'comments'        => 'integer',
        'shares'          => 'integer',
        'clicks'          => 'integer',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    /** Calculate engagement rate from current counters */
    public function recomputeEngagementRate(): float
    {
        if ($this->impressions <= 0) return 0;
        $engagements = $this->likes + $this->comments + $this->shares + $this->clicks;
        $rate = round(($engagements / $this->impressions) * 100, 2);
        $this->engagement_rate = $rate;
        return $rate;
    }
}

