<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One thing that happened, worth reacting to. See the migration for why the
 * bus is a table rather than an in-process dispatcher.
 */
class AgentEvent extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'name', 'source', 'client_id', 'payload', 'severity',
        'processed_at', 'handled_by', 'handler_result', 'attempts', 'created_at',
    ];

    protected $casts = [
        'payload'      => 'array',
        'processed_at' => 'datetime',
        'created_at'   => 'datetime',
    ];

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * Unprocessed and still worth trying.
     *
     * The attempts ceiling matters: without it a single event whose handler
     * always throws would be picked up by every dispatcher tick forever.
     */
    public function scopePending($query, int $maxAttempts = 3)
    {
        return $query->whereNull('processed_at')
            ->where('attempts', '<', $maxAttempts)
            ->orderBy('id');
    }
}
