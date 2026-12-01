<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MailRule extends Model
{
    protected $fillable = ['mail_account_id', 'name', 'folder', 'from_contains', 'subject_contains', 'action', 'destination', 'enabled', 'run_count', 'last_run_at', 'last_error'];
    protected $casts = ['enabled' => 'boolean', 'run_count' => 'integer', 'last_run_at' => 'datetime'];

    public function account() { return $this->belongsTo(MailAccount::class, 'mail_account_id'); }

    public function summary(): array
    {
        return $this->only(['id', 'mail_account_id', 'name', 'folder', 'from_contains', 'subject_contains', 'action', 'destination', 'enabled', 'run_count', 'last_run_at', 'last_error']);
    }
}
