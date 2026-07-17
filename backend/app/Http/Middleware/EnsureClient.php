<?php

namespace App\Http\Middleware;

use App\Models\Client;
use Closure;
use Illuminate\Http\Request;

/**
 * EnsureClient — gate for client-portal routes. Rejects any authenticated token
 * that does not belong to an active Client (e.g. an admin User token), so the
 * portal can never be reached with admin credentials and vice-versa.
 */
class EnsureClient
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();

        if (!($user instanceof Client)) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }
        if ($user->status !== 'active') {
            return response()->json(['message' => 'Your account is not active. Please contact us.'], 403);
        }

        return $next($request);
    }
}
