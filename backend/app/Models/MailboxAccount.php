<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MailboxAccount extends Model
{
    protected $fillable = ['user_id', 'label', 'email', 'password', 'verified_at'];
    protected $hidden = ['password', 'user_id'];
    protected function casts(): array
    {
        return ['password' => 'encrypted', 'verified_at' => 'datetime'];
    }
}
