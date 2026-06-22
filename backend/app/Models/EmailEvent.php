<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmailEvent extends Model
{
    public $timestamps = false; // only created_at, set explicitly on insert

    protected $fillable = [
        'campaign_id', 'lead_id', 'type', 'url', 'ip', 'user_agent', 'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];
}
