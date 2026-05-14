<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    protected $fillable = [
        'user_id',
        'action',
        'module',
        'model_type',
        'model_id',
        'old_values',
        'new_values',
        'ip_address',
        'user_agent',
        'route',
    ];

    protected $casts = [
        'old_values' => 'array',
        'new_values' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Convenience factory: record a dashboard action.
     */
    public static function record(
        string  $action,
        ?string $module    = null,
        ?object $subject   = null,
        array   $oldValues = [],
        array   $newValues = []
    ): static {
        $request = request();

        return static::create([
            'user_id'    => optional(auth())->id(),
            'action'     => $action,
            'module'     => $module,
            'model_type' => $subject ? get_class($subject) : null,
            'model_id'   => $subject?->getKey(),
            'old_values' => $oldValues ?: null,
            'new_values' => $newValues ?: null,
            'ip_address' => $request?->ip(),
            'user_agent' => substr($request?->userAgent() ?? '', 0, 500),
            'route'      => $request ? strtoupper($request->method()) . ' ' . $request->path() : null,
        ]);
    }
}
