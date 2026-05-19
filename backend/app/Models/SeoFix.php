<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class SeoFix extends Model
{
    protected $table = 'seo_fixes';

    protected $fillable = [
        'resource_type',
        'resource_id',
        'resource_url',
        'fix_type',
        'old_value',
        'new_value',
        'status',
        'applied_at',
        'error',
        'applied_by',
    ];

    protected $casts = [
        'applied_at' => 'datetime',
    ];

    // ── Scopes ────────────────────────────────────────────────────────────────

    public function scopeApplied($query)
    {
        return $query->where('status', 'applied');
    }

    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    public function scopeRecent($query, int $days = 7)
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }

    // ── Static helper ─────────────────────────────────────────────────────────

    public static function record(
        string $resourceType,
        ?int $resourceId,
        ?string $resourceUrl,
        string $fixType,
        ?string $oldValue,
        string $newValue,
        string $status = 'applied',
        string $appliedBy = 'on_page_seo_fix'
    ): self {
        return self::create([
            'resource_type' => $resourceType,
            'resource_id'   => $resourceId,
            'resource_url'  => $resourceUrl,
            'fix_type'      => $fixType,
            'old_value'     => $oldValue,
            'new_value'     => $newValue,
            'status'        => $status,
            'applied_at'    => $status === 'applied' ? now() : null,
            'applied_by'    => $appliedBy,
        ]);
    }
}
