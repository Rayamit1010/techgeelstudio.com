<?php

namespace App\Agents;

use App\Models\AgentTask;
use Illuminate\Support\Facades\Http;

/**
 * Security department — posture checks, with exactly one repair.
 *
 * It never edits a file's contents, never loosens anything and never touches
 * configuration, because an agent that can alter production security settings
 * is a larger risk than the misconfigurations it finds.
 *
 * The one exception is tightening a secret file to mode 0600 when granted
 * 'fs.tighten_secret_modes'. That change can only reduce access, it cannot
 * break the app (PHP runs as the file's owner), and the alternative was a
 * human being asked the same question every six hours: a world-readable .env
 * backup produced 296 critical findings in two weeks before anyone ran chmod.
 *
 * Every check here was written because it caught something real on
 * 2026-08-23: three .env backups containing ten secret lines between them were
 * sitting world-readable at mode 644 on a shared host, alongside a correctly
 * locked 600 original. Nothing was watching for it.
 *
 * No LLM. Every question has a correct answer that a model could only get
 * wrong more expensively.
 */
class SecurityAuditAgent extends BaseAgent
{
    protected function key(): string { return 'security_audit'; }

    /** Files that must never be readable by anyone but the owner. */
    private const SECRET_GLOBS = ['.env', '.env.*'];

    /** Templates carry no secrets and are legitimately readable. */
    private const SECRET_EXCEPTIONS = ['.env.example'];

    private const BASE_URL = 'https://techgeekstudio.com';

    /** Headers whose absence is a real weakening, not a preference. */
    private const REQUIRED_HEADERS = [
        'strict-transport-security',
        'x-content-type-options',
        'x-frame-options',
        'referrer-policy',
        'content-security-policy',
    ];

    protected function run(): AgentResult
    {
        $findings = array_merge(
            $this->checkSecretFilePermissions(),
            $this->checkSecretsNotServed(),
            $this->checkDebugMode(),
            $this->checkSecurityHeaders(),
            $this->checkStrayArchives(),
        );

        foreach ($findings as $f) {
            $f['severity'] === 'critical'
                ? $this->error("[{$f['severity']}] {$f['title']} — {$f['detail']}")
                : $this->warning("[{$f['severity']}] {$f['title']} — {$f['detail']}");
        }

        $critical = array_values(array_filter($findings, fn ($f) => $f['severity'] === 'critical'));

        // A security finding a human must see goes on the bus, where the COO
        // routes it to a person. Nothing here attempts to fix it.
        foreach ($critical as $f) {
            \App\Services\EventBus::emit('SECURITY_ALERT', $f, null, 'critical', $this->key());
        }

        return AgentResult::success(
            $findings
                ? sprintf('%d finding(s), %d critical', count($findings), count($critical))
                : 'No security findings',
            ['findings' => $findings, 'critical' => count($critical)],
        );
    }

    protected function handlesTasks(): bool
    {
        return true;
    }

    protected function runTask(AgentTask $task): AgentResult
    {
        // The same audit, on demand. Kept identical so a delegated run and a
        // scheduled one cannot disagree about the current posture.
        return $this->run();
    }

    /**
     * Anything matching .env* must be mode 600.
     *
     * Home directories on shared hosting are usually isolated, so this is
     * defence in depth rather than a proven breach — but a file holding a
     * database password and an API key has no reason to be group or world
     * readable, and the cost of being wrong about the isolation is total.
     */
    private function checkSecretFilePermissions(): array
    {
        $findings = [];

        foreach (self::SECRET_GLOBS as $glob) {
            foreach (glob(base_path($glob)) ?: [] as $path) {
                $name = basename($path);

                if (in_array($name, self::SECRET_EXCEPTIONS, true) || ! is_file($path)) {
                    continue;
                }

                $mode = fileperms($path) & 0777;

                if ($mode & 0077) {
                    $fixed = $this->can('fs.tighten_secret_modes') && self::tightenToOwnerOnly($path);

                    // A verified fix is still reported - someone created a
                    // readable secret file, and that habit is worth knowing
                    // about - but it no longer pages anyone.
                    $findings[] = [
                        'check'      => 'secret_file_permissions',
                        'severity'   => $fixed ? 'warning' : 'critical',
                        'title'      => $fixed ? 'Secret file was readable by others — locked down' : 'Secret file is readable by others',
                        'detail'     => $fixed
                            ? sprintf('%s was mode %04o; now 0600 (verified)', $name, $mode)
                            : sprintf('%s is mode %04o, expected 0600', $name, $mode),
                        'fix'        => $fixed ? 'none needed' : "chmod 600 {$name}",
                        'auto_fixed' => $fixed,
                    ];
                }
            }
        }

        return $findings;
    }

    /** chmod 0600, then re-read the mode: a fix is only claimed once verified. */
    public static function tightenToOwnerOnly(string $path): bool
    {
        if (! @chmod($path, 0600)) {
            return false;
        }

        clearstatcache(true, $path);

        return (fileperms($path) & 0077) === 0;
    }

    /** A secret file answering anything but 403/404 over HTTP is an emergency. */
    private function checkSecretsNotServed(): array
    {
        $findings = [];

        foreach (['api/.env', 'api/.env.production', 'api/composer.json', '.git/config'] as $path) {
            try {
                $status = Http::timeout(10)->withHeaders(['Cache-Control' => 'no-cache'])
                    ->get(self::BASE_URL . '/' . $path)->status();
            } catch (\Throwable $e) {
                continue;   // unreachable is not the same as exposed
            }

            if (! in_array($status, [401, 403, 404], true)) {
                $findings[] = [
                    'check'    => 'secret_served_over_http',
                    'severity' => 'critical',
                    'title'    => 'Sensitive path is being served',
                    'detail'   => "/{$path} returned HTTP {$status}",
                    'fix'      => 'block it in .htaccess immediately and rotate anything it exposed',
                ];
            }
        }

        return $findings;
    }

    private function checkDebugMode(): array
    {
        if (! config('app.debug')) {
            return [];
        }

        return [[
            'check'    => 'debug_mode',
            'severity' => 'critical',
            'title'    => 'APP_DEBUG is enabled in production',
            'detail'   => 'stack traces expose file paths, queries and environment values to visitors',
            'fix'      => 'set APP_DEBUG=false and re-cache config',
        ]];
    }

    private function checkSecurityHeaders(): array
    {
        try {
            $headers = Http::timeout(15)->get(self::BASE_URL . '/')->headers();
        } catch (\Throwable $e) {
            return [[
                'check'    => 'security_headers',
                'severity' => 'warning',
                'title'    => 'Could not read security headers',
                'detail'   => $e->getMessage(),
                'fix'      => 'check the site is reachable',
            ]];
        }

        $present = array_map('strtolower', array_keys($headers));
        $missing = array_values(array_diff(self::REQUIRED_HEADERS, $present));

        if (! $missing) {
            return [];
        }

        return [[
            'check'    => 'security_headers',
            'severity' => 'warning',
            'title'    => 'Missing security headers',
            'detail'   => implode(', ', $missing),
            'fix'      => 'add them to .htaccess',
        ]];
    }

    /**
     * Backups and dumps left in a web-served directory.
     *
     * These are how credentials leak long after the change that created them
     * is forgotten — which is exactly what the .env backups nearly were.
     */
    private function checkStrayArchives(): array
    {
        $webroot  = dirname(base_path());   // public_html
        $patterns = ['*.sql', '*.sql.gz', '*.zip', '*.tar.gz', '*.bak'];
        $found    = [];

        foreach ($patterns as $p) {
            foreach (glob("{$webroot}/{$p}") ?: [] as $file) {
                $found[] = basename($file) . ' (' . $this->humanSize(filesize($file) ?: 0) . ')';
            }
        }

        if (! $found) {
            return [];
        }

        return [[
            'check'    => 'stray_archives',
            'severity' => 'critical',
            'title'    => 'Archive or dump files in the web root',
            'detail'   => implode(', ', array_slice($found, 0, 10)),
            'fix'      => 'download what is needed, then delete them from the server',
        ]];
    }

    private function humanSize(int $bytes): string
    {
        foreach (['B', 'KB', 'MB', 'GB'] as $unit) {
            if ($bytes < 1024) {
                return round($bytes, 1) . $unit;
            }
            $bytes /= 1024;
        }

        return round($bytes, 1) . 'TB';
    }
}
