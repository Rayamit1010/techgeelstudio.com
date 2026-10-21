<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One row per AI API call. See the migration for why this exists.
 */
class AiUsage extends Model
{
    protected $table = 'ai_usage';

    /** Rows are written once and never updated. */
    public $timestamps = false;

    protected $fillable = [
        'agent_key', 'client_id', 'provider', 'model',
        'prompt_tokens', 'completion_tokens', 'total_tokens',
        'estimated_cost_usd', 'cost_known',
        'latency_ms', 'success', 'error', 'created_at',
    ];

    protected $casts = [
        'estimated_cost_usd' => 'float',
        'cost_known'         => 'boolean',
        'success'            => 'boolean',
        'created_at'         => 'datetime',
        'client_id'          => 'integer',
    ];

    /** Spend since midnight, in USD. */
    public static function spentToday(): float
    {
        return (float) static::whereDate('created_at', today())->sum('estimated_cost_usd');
    }

    /** Spend this calendar month, in USD. */
    public static function spentThisMonth(): float
    {
        return (float) static::where('created_at', '>=', now()->startOfMonth())->sum('estimated_cost_usd');
    }
}
