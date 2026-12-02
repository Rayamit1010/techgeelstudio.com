<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AgentRun extends Model
{
    protected $table = 'agent_runs';

    protected $fillable = [
        'agent_key', 'name', 'description', 'category',
        'schedule', 'enabled', 'config',
        'last_run_at', 'last_status', 'last_summary',
        'run_count', 'success_count', 'fail_count', 'fail_streak',
        // Registry fields. Omitting these from $fillable made
        // agents:registry-sync report "Updated 28 agent(s)" while Eloquent
        // silently discarded every one of them.
        'department', 'role', 'manager_key', 'permissions', 'kpis',
        'autonomy', 'cost_limit_usd', 'retry_limit', 'health_status',
    ];

    protected $casts = [
        'enabled'     => 'boolean',
        'config'      => 'array',
        'last_run_at' => 'datetime',
        'run_count'   => 'integer',
        'success_count' => 'integer',
        'fail_count'  => 'integer',
        'permissions' => 'array',
        'kpis'        => 'array',
        'cost_limit_usd' => 'float',
        'retry_limit' => 'integer',
    ];

    public function logs()
    {
        return $this->hasMany(AgentLog::class, 'agent_key', 'agent_key');
    }

    /** Seconds between runs for each schedule type */
    public static function scheduleToSeconds(string $schedule): int
    {
        return match ($schedule) {
            'every_5min'  => 300,
            'every_15min' => 900,
            'every_30min' => 1800,
            'hourly'      => 3600,
            'every_6h'    => 21600,
            'daily'       => 86400,
            'weekly'      => 604800,
            default       => 86400,
        };
    }

    /** Is this agent due to run right now? */
    public function isDue(): bool
    {
        if (!$this->enabled) return false;
        if ($this->last_run_at === null) return true;

        $cooldown = self::scheduleToSeconds($this->schedule);

        // abs() is load-bearing. Carbon 3 returns a SIGNED diff where Carbon 2
        // returned the absolute value, and composer.lock allows either
        // ("nesbot/carbon": "^2.71.0 || ^3.0.0"). Once Carbon 3 resolved,
        // now()->diffInSeconds($past) went negative, so `>= $cooldown` was
        // never true and EVERY agent skipped with "cooldown not elapsed" —
        // silently, forever. Measured on production 2026-08-22: lead_qualifier
        // last ran 2026-05-18 and reported -8,269,121 seconds, i.e. 96 days
        // overdue but never due. The whole 29-agent fleet was dead for three
        // months and nothing alerted, because skipping is not an error.
        return abs(now()->diffInSeconds($this->last_run_at)) >= $cooldown;
    }

    /** Human-readable "next run in X" string */
    public function nextRunIn(): string
    {
        if ($this->last_run_at === null) return 'now';
        $cooldown  = self::scheduleToSeconds($this->schedule);
        $elapsed   = abs(now()->diffInSeconds($this->last_run_at));   // signed under Carbon 3 - see isDue()
        $remaining = max(0, $cooldown - $elapsed);

        if ($remaining === 0) return 'now';
        if ($remaining < 120) return "{$remaining}s";
        if ($remaining < 7200) return round($remaining / 60) . 'm';
        if ($remaining < 172800) return round($remaining / 3600) . 'h';
        return round($remaining / 86400) . 'd';
    }
}
