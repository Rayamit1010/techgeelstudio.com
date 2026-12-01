<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

/**
 * A unit of work one agent hands to another. See the migration for why this
 * is separate from the human-facing `tasks` table.
 */
class AgentTask extends Model
{
    public const PENDING           = 'PENDING';
    public const QUEUED            = 'QUEUED';
    public const RUNNING           = 'RUNNING';
    public const WAITING           = 'WAITING';
    public const APPROVAL_REQUIRED = 'APPROVAL_REQUIRED';
    public const COMPLETED         = 'COMPLETED';
    public const FAILED            = 'FAILED';
    public const RETRYING          = 'RETRYING';
    public const ESCALATED         = 'ESCALATED';
    public const CANCELLED         = 'CANCELLED';

    /** States from which no further work happens without human action. */
    public const TERMINAL = [self::COMPLETED, self::FAILED, self::CANCELLED, self::ESCALATED];

    protected $fillable = [
        'task_uid', 'department', 'manager_key', 'assigned_agent',
        'client_id', 'project_id',
        'objective', 'context', 'inputs', 'output',
        'priority', 'status', 'risk', 'approval_required', 'approved_at', 'approved_by',
        'dependencies', 'deadline',
        'retry_count', 'max_retries', 'error',
        'evidence', 'confidence',
        'started_at', 'completed_at',
    ];

    protected $casts = [
        'context'           => 'array',
        'inputs'            => 'array',
        'output'            => 'array',
        'dependencies'      => 'array',
        'evidence'          => 'array',
        'approval_required' => 'boolean',
        'approved_at'       => 'datetime',
        'deadline'          => 'datetime',
        'started_at'        => 'datetime',
        'completed_at'      => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $task) {
            $task->task_uid ??= (string) Str::uuid();
        });
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /** Ready to run: not blocked, not awaiting approval, not finished. */
    public function scopeRunnable($query)
    {
        return $query->whereIn('status', [self::PENDING, self::QUEUED, self::RETRYING])
            ->where(function ($q) {
                // RETRYING uses deadline as its backoff time. Without this
                // guard the same worker claims its failed task again in this
                // tick and exhausts every retry before the provider can recover.
                $q->where('status', '!=', self::RETRYING)
                    ->orWhereNull('deadline')
                    ->orWhere('deadline', '<=', now());
            })
            ->where(function ($q) {
                $q->where('approval_required', false)->orWhereNotNull('approved_at');
            });
    }

    /** Every dependency must have completed before this task may start. */
    public function dependenciesSatisfied(): bool
    {
        $uids = $this->dependencies ?: [];

        if (! $uids) {
            return true;
        }

        return static::whereIn('task_uid', array_unique($uids))
            ->where('client_id', $this->client_id)
            ->where('status', self::COMPLETED)
            ->count() === count(array_unique($uids));
    }

    public function isTerminal(): bool
    {
        return in_array($this->status, self::TERMINAL, true);
    }

    public function hasRetriesLeft(): bool
    {
        return $this->retry_count < $this->max_retries;
    }
}

