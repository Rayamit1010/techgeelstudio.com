<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClientDocument extends Model
{
    protected $fillable = [
        'client_id', 'title', 'category', 'file_path', 'file_name',
        'file_size', 'mime_type', 'uploaded_by',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    public function client()
    {
        return $this->belongsTo(Client::class);
    }
}
