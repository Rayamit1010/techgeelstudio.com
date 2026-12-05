<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Throwable;

/** A narrow liveness signal, not a claim that individual agents succeeded. */
final class ScheduledAgentHeartbeat
{
    public const KEY = 'monitor:agents:scheduled-pass:v1';
    public const MAX_AGE_SECONDS = 20 * 60;

    public static function record(bool $clean): void
    {
        try {
            if (Cache::put(self::KEY, ['at' => now()->timestamp, 'clean' => $clean], 24 * 60 * 60)) {
                return;
            }
        } catch (Throwable) {
            // Heartbeat storage is best-effort; it must not break the scheduler.
        }
        try {
            Log::warning('Scheduled agent heartbeat could not be recorded.');
        } catch (Throwable) {
            // Logging availability must not make agent execution depend on telemetry.
        }
    }

    public static function status(): string
    {
        try {
            $last = Cache::get(self::KEY);
        } catch (Throwable) {
            return 'unavailable';
        }
        if (!is_array($last) || !is_int($last['at'] ?? null) || $last['at'] <= 0 || !is_bool($last['clean'] ?? null)) {
            return 'missing';
        }
        $age = now()->timestamp - $last['at'];
        if ($age < -60) {
            return 'unavailable';
        }

        if ($age > self::MAX_AGE_SECONDS) {
            return 'stale';
        }

        return $last['clean'] ? 'ok' : 'degraded';
    }
}
