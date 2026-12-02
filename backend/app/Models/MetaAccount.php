<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MetaAccount extends Model
{
    protected $fillable = [
        'client_id', 'user_id', 'account_type', 'provider_account_id', 'business_name',
        'page_id', 'page_name', 'instagram_account_id', 'instagram_username',
        'access_token', 'token_expires_at', 'scopes', 'settings', 'status', 'last_error', 'last_sync_at',
    ];

    protected $hidden = ['access_token'];

    protected $casts = [
        'access_token' => 'encrypted',
        'scopes' => 'array',
        'settings' => 'array',
        'token_expires_at' => 'datetime',
        'last_sync_at' => 'datetime',
    ];

    public function client(): BelongsTo { return $this->belongsTo(Client::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
