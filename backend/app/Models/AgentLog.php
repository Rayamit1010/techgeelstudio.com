<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AgentLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'agent_key', 'run_id', 'level', 'message', 'context',
    ];

    protected $casts = [
        'context'    => 'array',
        'created_at' => 'datetime',
    ];
}
