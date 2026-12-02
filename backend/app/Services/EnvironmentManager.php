<?php

namespace App\Services;

use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Log;

use Illuminate\Support\Facades\Config;

class EnvironmentManager
{
    /**
     * Where the environment files live, and which environment we are in.
     *
     * Both default to the running application. They are injectable so this
     * class can be exercised against a scratch directory — without that seam
     * any test of the write paths would edit the real .env, which is exactly
     * the file you least want a test suite touching.
     */
    public function __construct(
        private ?string $basePath = null,
        private ?string $environment = null,
    ) {}

    private function path(string $file): string
    {
        return rtrim($this->basePath ?? base_path(), '/\\') . DIRECTORY_SEPARATOR . $file;
    }

    private function environmentName(): string
    {
        return $this->environment ?? (string) config('app.env');
    }

    /**
     * Values that are safe to show back to the dashboard as plain text.
     */
    private const PLAIN_TEXT_KEYS = [
        'AI_PROVIDER',
        'CLAUDE_MODEL',
        'OPENAI_MODEL',
        'GEMINI_MODEL',
        'GROK_MODEL',
        'GOOGLE_CLIENT_ID',
        'GOOGLE_ANALYTICS_ID',
        'GOOGLE_SEARCH_CONSOLE_SITE',
        'MAIL_HOST',
        'MAIL_PORT',
        'MAIL_ENCRYPTION',
        'MAIL_FROM_ADDRESS',
        'WHATSAPP_PHONE_ID',
        'MAIL_IMAP_HOST',
        'MAIL_IMAP_PORT',
        'MAIL_IMAP_ENCRYPTION',
        'GOOGLE_PLACE_ID',
        'RECAPTCHA_SITE_KEY',
    ];

    public function snapshot(array $keys): array
    {
        $env = $this->readEnvContent();
        $result = [];

        foreach ($keys as $key) {
            $value = $this->extractValue($env, $key);
            $result[$key] = $this->formatForDisplay($key, $value);
        }

        return $result;
    }

    public function update(array $updates, array $allowedKeys, array $configMap = []): array
    {
        $env = $this->readEnvContent();
        $applied = [];
        $mirror  = [];

        foreach ($updates as $key => $rawValue) {
            if (!in_array($key, $allowedKeys, true)) {
                continue;
            }

            $value = trim((string) $rawValue);
            if ($value === '') {
                continue;
            }

            $currentValue = $this->extractValue($env, $key);
            if ($currentValue !== null && !$this->shouldPersistMaskedValue($key, $value, $currentValue)) {
                continue;
            }

            $env = $this->upsertKey($env, $key, $value);
            $this->syncRuntime($key, $value, $configMap);
            $applied[] = $key;
            // Kept separate from $applied: this method RETURNS $applied, and
            // callers log it. It must stay a list of key names — never values.
            $mirror[$key] = $value;
        }

        $this->writeEnvContent($env);

        if ($applied) {
            // Mirror BEFORE re-caching: config:cache reads .env.{APP_ENV} and it
            // must already hold the new value, or the cache is rebuilt from the
            // stale one and the save silently does nothing.
            $this->mirrorToEnvironmentFile($mirror);
            $this->refreshConfigCache();
        }

        return $applied;
    }

    /**
     * Make a saved credential take effect beyond the current request.
     *
     * Without this, saving a key from the dashboard wrote .env correctly and
     * changed nothing: syncRuntime() patches the current process, but every
     * later web request and every cron agent reads the CACHED config, which
     * still held the old value. The key looked saved and stayed inert.
     *
     * That is not hypothetical — it is why the Search Console token appeared
     * dead on 2026-08-23 after the OAuth callback had already stored a good
     * one. Rebuilding the cache was the actual fix.
     *
     * Rebuild rather than merely clear, so the site keeps a cached config; if
     * the rebuild cannot run, clearing still leaves a correct (if slower)
     * state, and that is the safer failure.
     */
    protected function refreshConfigCache(): void
    {
        try {
            Artisan::call('config:cache');
        } catch (\Throwable $e) {
            Log::warning('config:cache failed after env update; clearing instead', [
                'error' => $e->getMessage(),
            ]);

            try {
                Artisan::call('config:clear');
            } catch (\Throwable $inner) {
                // Last resort: delete the cache file directly, so the app
                // cannot be left serving a stale credential.
                @unlink($this->path('bootstrap/cache/config.php'));
                Log::error('config cache could not be refreshed; removed the file', [
                    'error' => $inner->getMessage(),
                ]);
            }
        }
    }

    /**
     * Revoke a credential: remove it from every environment file and from the
     * running process, then rebuild the cache the app actually reads.
     *
     * This exists because deleting a key from the dashboard did nothing at all.
     * The controller called update([$key => '']), and update() skips empty
     * values — that guard is what lets the dashboard send a masked value back
     * unchanged without overwriting the real one. So the request returned
     * "Key cleared", the secret stayed on disk, and a leaked credential could
     * not be revoked from the UI at all.
     *
     * Clearing needs its own path for three reasons the update() path cannot
     * serve:
     *
     *  1. The line is REMOVED, not blanked. `KEY=` makes env('KEY', $default)
     *     return an empty string rather than the default, so a blanked key is
     *     not the same as an absent one — and IntegrationHealthAgent draws a
     *     real distinction between "missing" and "present but empty".
     *  2. It must clear .env.{APP_ENV} too. Production runs cached, and
     *     config:cache rebuilds from that file, so a key removed only from
     *     .env comes straight back on the next rebuild. See envFiles().
     *  3. The config cache must be rebuilt immediately, or the revoked
     *     credential keeps being served to every request and cron agent from
     *     the cache. Revocation that takes effect "eventually" is not
     *     revocation.
     *
     * Returns whether the key was actually present somewhere.
     */
    public function clear(string $key, array $allowedKeys, array $configMap = []): bool
    {
        if (! in_array($key, $allowedKeys, true)) {
            return false;
        }

        $removed = false;

        foreach ($this->envFiles() as $index => $path) {
            // envFiles() always names .env whether or not it exists; reading a
            // missing one would warn and then "strip" nothing.
            if (! is_file($path)) {
                continue;
            }

            $content  = (string) file_get_contents($path);
            $stripped = $this->removeKey($content, $key);

            if ($stripped === $content) {
                continue;
            }

            file_put_contents($path, $stripped, LOCK_EX);

            // Match mirrorToEnvironmentFile(): tighten the environment-specific
            // file, leave .env's own permissions alone so this never locks the
            // web server out of the file it boots from.
            if ($index > 0) {
                @chmod($path, 0600);
            }

            $removed = true;
        }

        $this->forgetRuntime($key, $configMap);
        $this->refreshConfigCache();

        return $removed;
    }

    /** Drop the whole assignment line, so the key reads as absent, not empty. */
    private function removeKey(string $envContent, string $key): string
    {
        return (string) preg_replace(
            '/^' . preg_quote($key, '/') . '=.*(?:\r?\n|$)/m',
            '',
            $envContent,
        );
    }

    /**
     * Purge the value from the current process.
     *
     * syncRuntime() puts credentials into putenv/$_ENV/$_SERVER on save, so
     * without the mirror image of that here the revoked secret would stay
     * readable for the rest of the request that revoked it.
     */
    private function forgetRuntime(string $key, array $configMap): void
    {
        putenv($key);                 // no '=' unsets
        unset($_ENV[$key], $_SERVER[$key]);

        if (isset($configMap[$key])) {
            Config::set($configMap[$key], null);
        }
    }

    public function formatForDisplay(string $key, ?string $value): string
    {
        if ($value === null || $value === '' || str_contains($value, 'your-') || str_contains($value, '-here')) {
            return '';
        }

        if (in_array($key, self::PLAIN_TEXT_KEYS, true)) {
            return $value;
        }

        return $this->maskSecret($value);
    }

    private function shouldPersistMaskedValue(string $key, string $incoming, string $current): bool
    {
        if (in_array($key, self::PLAIN_TEXT_KEYS, true)) {
            return $incoming !== $current;
        }

        return $incoming !== $this->maskSecret($current);
    }

    private function maskSecret(string $value): string
    {
        $length = strlen($value);

        if ($length <= 4) {
            return str_repeat('*', $length);
        }

        return str_repeat('*', max(4, $length - 4)) . substr($value, -4);
    }

    private function readEnvContent(): string
    {
        $path = $this->path('.env');

        return file_exists($path) ? (string) file_get_contents($path) : '';
    }

    /**
     * Every environment file that production actually reads.
     *
     * Writing only .env is not enough, and the reason is easy to miss.
     * `php artisan config:cache` bootstraps a SECOND application to gather fresh
     * config. By then APP_ENV=production is already in the environment from the
     * first bootstrap, so Laravel's checkForSpecificEnvironmentFile() points that
     * nested load at .env.{APP_ENV} and loads it mutably — overwriting every key
     * it defines. Production always runs cached, so for any key present in both
     * files, **.env.production wins**.
     *
     * Measured on this host: with AI_PROVIDER=groq in .env and openrouter in
     * .env.production, the uncached value read 'groq' and the cached value read
     * 'openrouter'. A credential saved from the dashboard therefore looked
     * saved, verified correct uncached, and was still ignored by the running app.
     * It is the same trap that forced the GSC refresh token to be copied into
     * .env.production by hand.
     *
     * Keys that exist ONLY in .env are unaffected — the first load supplies them.
     */
    private function envFiles(): array
    {
        $files = [$this->path('.env')];

        $specific = $this->path('.env.' . $this->environmentName());
        if ($specific !== $files[0] && is_file($specific)) {
            $files[] = $specific;
        }

        return $files;
    }

    private function writeEnvContent(string $content): void
    {
        // LOCK_EX prevents race conditions when two requests update .env simultaneously
        file_put_contents($this->path('.env'), $content, LOCK_EX);
    }

    /**
     * Mirror the given keys into the environment-specific file, so a saved value
     * survives config:cache. Only keys the file already defines are rewritten,
     * plus any key being set for the first time — this never copies the whole of
     * .env across, because the two files legitimately differ (19 keys here).
     */
    private function mirrorToEnvironmentFile(array $updates): void
    {
        foreach (array_slice($this->envFiles(), 1) as $path) {
            $content = (string) file_get_contents($path);

            // upsertKey() so the quoting matches .env exactly.
            foreach ($updates as $key => $value) {
                $content = $this->upsertKey($content, $key, (string) $value);
            }

            file_put_contents($path, $content, LOCK_EX);
            @chmod($path, 0600);
        }
    }

    private function extractValue(string $envContent, string $key): ?string
    {
        if (!preg_match('/^' . preg_quote($key, '/') . '=(.*)$/m', $envContent, $matches)) {
            return null;
        }

        return $this->unquoteValue(trim($matches[1]));
    }

    private function upsertKey(string $envContent, string $key, string $value): string
    {
        $quotedValue = $this->quoteEnvValue($value);
        $pattern = '/^' . preg_quote($key, '/') . '=.*$/m';

        if (preg_match($pattern, $envContent)) {
            return (string) preg_replace($pattern, "{$key}={$quotedValue}", $envContent);
        }

        $separator = $envContent === '' || str_ends_with($envContent, PHP_EOL) ? '' : PHP_EOL;

        return $envContent . $separator . "{$key}={$quotedValue}" . PHP_EOL;
    }

    private function syncRuntime(string $key, string $value, array $configMap): void
    {
        putenv("{$key}={$value}");
        $_ENV[$key] = $value;
        $_SERVER[$key] = $value;

        if (isset($configMap[$key])) {
            Config::set($configMap[$key], $value);
        }
    }

    private function quoteEnvValue(string $value): string
    {
        if ((str_starts_with($value, '"') && str_ends_with($value, '"')) ||
            (str_starts_with($value, "'") && str_ends_with($value, "'"))) {
            return $value;
        }

        if (preg_match('/[\s#=]/', $value)) {
            return '"' . addslashes($value) . '"';
        }

        return $value;
    }

    private function unquoteValue(string $value): string
    {
        if (
            (str_starts_with($value, '"') && str_ends_with($value, '"')) ||
            (str_starts_with($value, "'") && str_ends_with($value, "'"))
        ) {
            return stripcslashes(substr($value, 1, -1));
        }

        return $value;
    }
}
