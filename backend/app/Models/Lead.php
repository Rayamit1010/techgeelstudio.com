<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $fillable = [
        'name', 'email', 'phone', 'company', 'service_interest',
        'budget_range', 'message', 'source_page', 'source_type',
        'status', 'notes', 'score', 'priority', 'assigned_to', 'follow_up_at',
        'unsubscribed_at',
    ];

    protected $casts = [
        'unsubscribed_at' => 'datetime',
        'follow_up_at'    => 'datetime',
    ];
}
