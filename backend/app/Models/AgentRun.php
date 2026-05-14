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
        'run_count', 'success_count', 'fail_count',
    ];

    protected $casts = [
        'enabled'     => 'boolean',
        'config'      => 'array',
        'last_run_at' => 'datetime',
        'run_count'   => 'integer',
        'success_count' => 'integer',
        'fail_count'  => 'integer',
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
        return now()->diffInSeconds($this->last_run_at) >= $cooldown;
    }

    /** Human-readable "next run in X" string */
    public function nextRunIn(): string
    {
        if ($this->last_run_at === null) return 'now';
        $cooldown  = self::scheduleToSeconds($this->schedule);
        $elapsed   = now()->diffInSeconds($this->last_run_at);
        $remaining = max(0, $cooldown - $elapsed);

        if ($remaining === 0) return 'now';
        if ($remaining < 120) return "{$remaining}s";
        if ($remaining < 7200) return round($remaining / 60) . 'm';
        if ($remaining < 172800) return round($remaining / 3600) . 'h';
        return round($remaining / 86400) . 'd';
    }
}
