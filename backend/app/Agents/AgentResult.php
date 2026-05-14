<?php

namespace App\Agents;

/**
 * Immutable result returned by every agent's run() method.
 */
final class AgentResult
{
    private function __construct(
        public readonly bool   $success,
        public readonly string $summary,
        public readonly array  $metrics = [],
        public readonly ?string $error  = null,
    ) {}

    public static function success(string $summary, array $metrics = []): self
    {
        return new self(true, $summary, $metrics);
    }

    public static function failure(string $error, array $metrics = []): self
    {
        return new self(false, $error, $metrics, $error);
    }

    public static function skipped(string $reason): self
    {
        return new self(true, "Skipped: {$reason}", []);
    }
}
