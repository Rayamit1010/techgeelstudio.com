<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\ScheduledAgentHeartbeat;
use Illuminate\Http\JsonResponse;

final class ScheduledAgentHealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $status = ScheduledAgentHeartbeat::status();

        return response()->json(['signal' => 'scheduled_agent_pass', 'status' => $status], $status === 'ok' ? 200 : 503)
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('X-Robots-Tag', 'noindex');
    }
}
