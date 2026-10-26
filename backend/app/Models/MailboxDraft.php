<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MailboxDraft extends Model
{
    protected $appends = ['review_token'];
    protected $fillable = ['mailbox_account_id', 'content', 'message_id', 'status', 'sent_at'];
    public function getReviewTokenAttribute(): string
    {
        return hash('sha256', $this->message_id.json_encode($this->content, JSON_THROW_ON_ERROR));
    }
    protected function casts(): array
    {
        return ['content' => 'encrypted:array', 'sent_at' => 'datetime'];
    }
}
