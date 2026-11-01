<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * A provider mailbox owned by the admin workspace.
 *
 * `connection` uses Laravel's encrypted cast. It must never be returned from
 * an API resource or logged. Phase 1 stores the connection safely; provider
 * adapters and mailbox synchronization are introduced in Phase 2.
 */
class MailAccount extends Model
{
    protected $fillable = [
        'name', 'address', 'provider', 'username', 'connection', 'capabilities',
        'active', 'status', 'last_error', 'last_tested_at', 'last_synced_at',
    ];

    protected $casts = [
        'connection'     => 'encrypted:array',
        'capabilities'   => 'array',
        'active'         => 'boolean',
        'last_tested_at' => 'datetime',
        'last_synced_at' => 'datetime',
    ];

    public function safeSummary(): array
    {
        return [
            'id'              => $this->id,
            'name'            => $this->name,
            'address'         => $this->address,
            'provider'        => $this->provider,
            'username'        => $this->username,
            'capabilities'    => $this->capabilities ?: [],
            'active'          => (bool) $this->active,
            'status'          => $this->status,
            'last_error'      => $this->last_error,
            'last_tested_at'  => $this->last_tested_at?->toIso8601String(),
            'last_synced_at'  => $this->last_synced_at?->toIso8601String(),
            'has_credentials' => filled($this->connection),
        ];
    }

    public function rules()
    {
        return $this->hasMany(MailRule::class);
    }
}
