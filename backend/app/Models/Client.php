<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Client — a portal user (distinct from admin `User`). Authenticates via Sanctum
 * with a token carrying the 'client' ability. Scoped to its own data by email.
 */
class Client extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $fillable = [
        'name', 'email', 'company', 'phone', 'password', 'status', 'last_login_at',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'password'      => 'hashed',
            'last_login_at' => 'datetime',
        ];
    }

    public function brandProfiles(): HasMany
    {
        return $this->hasMany(ClientBrandProfile::class);
    }

    public function brandDecisions(): HasMany
    {
        return $this->hasMany(ClientBrandDecision::class);
    }

    public function creativeProjects(): HasMany
    {
        return $this->hasMany(CreativeProject::class);
    }
}
