<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoStrategyPlan extends Model
{
    protected $fillable = ['user_id', 'title', 'summary', 'status', 'keywords'];

    protected $casts = ['keywords' => 'array'];
}
