<?php

namespace Tests\Unit;

use App\Support\CronRequestGuard;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

class CronRequestGuardTest extends TestCase
{
    public static function unsafeConfiguration(): array
    {
        return [
            'missing' => [false],
            'empty' => [''],
            'short' => ['short-secret'],
            'non-string' => [['unexpected']],
        ];
    }

    #[DataProvider('unsafeConfiguration')]
    public function test_it_fails_closed_without_a_strong_configured_secret(mixed $secret): void
    {
        $this->assertFalse(CronRequestGuard::isConfigured($secret));
        $this->assertFalse(CronRequestGuard::authorizes($secret, $secret));
    }

    public function test_it_accepts_the_exact_configured_secret(): void
    {
        $secret = str_repeat('a', 32);

        $this->assertTrue(CronRequestGuard::isConfigured($secret));
        $this->assertTrue(CronRequestGuard::authorizes($secret, $secret));
    }

    public function test_it_rejects_wrong_or_non_string_credentials(): void
    {
        $secret = str_repeat('b', 32);

        $this->assertFalse(CronRequestGuard::authorizes($secret, str_repeat('c', 32)));
        $this->assertFalse(CronRequestGuard::authorizes($secret, ['token']));
        $this->assertFalse(CronRequestGuard::authorizes($secret, null));
    }
}
