<?php

namespace Tests\Unit;

use App\Services\EnvironmentManager;
use PHPUnit\Framework\TestCase;

/**
 * Revocation of a stored credential.
 *
 * The dashboard's DELETE endpoint reported "Key cleared" while leaving the
 * secret on disk, so a leaked credential could not be revoked from the UI.
 * These tests pin the behaviour that fixes it, and the first one pins the
 * original defect so it cannot quietly return.
 */
class EnvironmentManagerClearTest extends TestCase
{
    private string $dir;

    /** Records refreshConfigCache() instead of rebuilding the real app cache. */
    private function manager(): EnvironmentManager
    {
        return new class ($this->dir, 'production') extends EnvironmentManager {
            public int $cacheRefreshes = 0;

            protected function refreshConfigCache(): void
            {
                $this->cacheRefreshes++;
            }
        };
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->dir = sys_get_temp_dir() . '/envmgr-' . bin2hex(random_bytes(6));
        mkdir($this->dir);

        // Both files, because production runs from the cached config and
        // config:cache rebuilds that from .env.production.
        file_put_contents(
            $this->dir . '/.env',
            "APP_ENV=production\nGROQ_API_KEY=live-secret-value\nMAIL_HOST=smtp.example.com\n",
        );
        file_put_contents(
            $this->dir . '/.env.production',
            "APP_ENV=production\nGROQ_API_KEY=live-secret-value\nMAIL_HOST=smtp.example.com\n",
        );
    }

    protected function tearDown(): void
    {
        foreach (['.env', '.env.production'] as $f) {
            @unlink($this->dir . '/' . $f);
        }
        @rmdir($this->dir);

        parent::tearDown();
    }

    private function envText(string $file): string
    {
        return (string) file_get_contents($this->dir . '/' . $file);
    }

    /**
     * The original defect: deleting via update([$key => '']) is a no-op.
     *
     * This is what the controller used to do, and why the endpoint lied.
     */
    public function test_update_with_an_empty_value_does_not_remove_a_key(): void
    {
        $this->manager()->update(
            ['GROQ_API_KEY' => ''],
            ['GROQ_API_KEY'],
        );

        $this->assertStringContainsString(
            'live-secret-value',
            $this->envText('.env'),
            'update() must keep skipping empty values — that guard protects masked round-trips.',
        );
    }

    public function test_clear_removes_the_key_from_every_environment_file(): void
    {
        $manager = $this->manager();

        $this->assertTrue($manager->clear('GROQ_API_KEY', ['GROQ_API_KEY']));

        foreach (['.env', '.env.production'] as $file) {
            $this->assertStringNotContainsString('live-secret-value', $this->envText($file), $file);
            $this->assertStringNotContainsString('GROQ_API_KEY', $this->envText($file), $file);
        }
    }

    /** A blanked key is not an absent key: env() would return '' not the default. */
    public function test_clear_removes_the_whole_line_rather_than_blanking_it(): void
    {
        $this->manager()->clear('GROQ_API_KEY', ['GROQ_API_KEY']);

        $this->assertDoesNotMatchRegularExpression(
            '/^GROQ_API_KEY=/m',
            $this->envText('.env'),
        );
    }

    public function test_clear_leaves_other_keys_untouched(): void
    {
        $this->manager()->clear('GROQ_API_KEY', ['GROQ_API_KEY']);

        foreach (['.env', '.env.production'] as $file) {
            $this->assertStringContainsString('MAIL_HOST=smtp.example.com', $this->envText($file), $file);
            $this->assertStringContainsString('APP_ENV=production', $this->envText($file), $file);
        }
    }

    /** Revocation that takes effect "eventually" is not revocation. */
    public function test_clear_rebuilds_the_config_cache(): void
    {
        $manager = $this->manager();
        $manager->clear('GROQ_API_KEY', ['GROQ_API_KEY']);

        $this->assertSame(1, $manager->cacheRefreshes);
    }

    public function test_clear_purges_the_value_from_the_running_process(): void
    {
        putenv('GROQ_API_KEY=live-secret-value');
        $_ENV['GROQ_API_KEY'] = $_SERVER['GROQ_API_KEY'] = 'live-secret-value';

        $this->manager()->clear('GROQ_API_KEY', ['GROQ_API_KEY']);

        $this->assertFalse(getenv('GROQ_API_KEY'));
        $this->assertArrayNotHasKey('GROQ_API_KEY', $_ENV);
        $this->assertArrayNotHasKey('GROQ_API_KEY', $_SERVER);
    }

    public function test_clear_refuses_a_key_outside_the_allowlist(): void
    {
        $this->assertFalse($this->manager()->clear('APP_KEY', ['GROQ_API_KEY']));

        $this->assertStringContainsString('APP_ENV=production', $this->envText('.env'));
        $this->assertStringContainsString('live-secret-value', $this->envText('.env'));
    }

    public function test_clear_reports_false_when_the_key_was_never_set(): void
    {
        $this->assertFalse($this->manager()->clear('STRIPE_SECRET_KEY', ['STRIPE_SECRET_KEY']));
    }
}
