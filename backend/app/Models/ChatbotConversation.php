<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ChatbotConversation extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'session_id', 'page_url', 'messages', 'lead_captured',
        'lead_id', 'last_message_at', 'started_at',
    ];

    protected $casts = [
        'messages'        => 'array',
        'lead_captured'   => 'boolean',
        'last_message_at' => 'datetime',
        'started_at'      => 'datetime',
    ];
}
