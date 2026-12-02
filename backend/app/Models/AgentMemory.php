<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Scoped, durable memory. Reads MUST pass the scope and client, so one
 * client's context can never be handed to another client's work.
 */
class AgentMemory extends Model
{
    protected $table = 'agent_memory';

    protected $fillable = ['scope', 'client_id', 'owner_key', 'key', 'value', 'summary', 'expires_at'];

    protected $casts = [
        'value'      => 'array',
        'expires_at' => 'datetime',
    ];

    public function scopeAlive($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
        });
    }

    /**
     * Read one slot. Returns $default when absent or expired.
     *
     * client_id is part of the lookup rather than an optional filter, so
     * forgetting it returns nothing instead of another client's data.
     */
    public static function recall(string $scope, string $key, ?int $clientId = null, ?string $ownerKey = null, $default = null)
    {
        $row = static::alive()
            ->where('scope', $scope)
            ->where('client_id', $clientId)
            ->where('owner_key', $ownerKey)
            ->where('key', $key)
            ->first();

        return $row ? $row->value : $default;
    }

    /** Write one slot, replacing whatever was there. */
    public static function remember(
        string $scope,
        string $key,
        $value,
        ?int $clientId = null,
        ?string $ownerKey = null,
        ?string $summary = null,
        ?\DateTimeInterface $expiresAt = null,
    ): self {
        return static::updateOrCreate(
            ['scope' => $scope, 'client_id' => $clientId, 'owner_key' => $ownerKey, 'key' => $key],
            ['value' => $value, 'summary' => $summary, 'expires_at' => $expiresAt],
        );
    }
}
