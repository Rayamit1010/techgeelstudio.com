<?php

namespace App\Support;

final class CronRequestGuard
{
    private const MINIMUM_SECRET_LENGTH = 32;

    public static function isConfigured(mixed $secret): bool
    {
        return is_string($secret)
            && strlen($secret) >= self::MINIMUM_SECRET_LENGTH;
    }

    public static function authorizes(mixed $secret, mixed $provided): bool
    {
        if (! self::isConfigured($secret) || ! is_string($provided)) {
            return false;
        }

        return hash_equals($secret, $provided);
    }
}
