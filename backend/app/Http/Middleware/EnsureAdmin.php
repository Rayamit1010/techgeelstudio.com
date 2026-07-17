<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;

/**
 * EnsureAdmin — gate for admin/dashboard routes. Now that client-portal tokens
 * also exist (on the Client model), `auth:sanctum` alone is no longer enough to
 * prove the caller is an admin. This rejects any token that isn't owned by an
 * admin User, so a client token can never reach admin endpoints.
 */
class EnsureAdmin
{
    public function handle(Request $request, Closure $next)
    {
        if (!($request->user() instanceof User)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return $next($request);
    }
}
