<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Proposal extends Model
{
    protected $fillable = [
        'client_name', 'client_email', 'lead_id',
        'lines', 'total', 'notes', 'valid_until', 'status',
    ];

    protected $casts = [
        'lines'       => 'array',
        'total'       => 'float',
        'valid_until' => 'date:Y-m-d',
    ];

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
