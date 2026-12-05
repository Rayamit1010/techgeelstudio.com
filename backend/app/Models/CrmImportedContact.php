<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CrmImportedContact extends Model
{
    protected $fillable = ['email_key', 'contact', 'source', 'imported_by'];

    protected $hidden = ['email_key', 'imported_by'];

    protected function casts(): array
    {
        return ['contact' => 'encrypted:array', 'source' => 'encrypted'];
    }
}
