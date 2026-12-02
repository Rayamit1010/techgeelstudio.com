<?php

namespace App\Agents;

use App\Models\AgentRun;
use App\Models\AgentTask;
use Illuminate\Support\Facades\DB;

/**
 * DevOps department — infrastructure health, read-only.
 *
 * Watches the things that end a business quietly: an expired certificate, a
 * full disk, a database that stopped answering, a cron that stopped firing.
 *
 * That last one is not hypothetical. The agent fleet was dead for 96 days
 * because a Carbon 3 signed-diff change made every agent believe its cooldown
 * had not elapsed, and nothing was watching the watchers. agents:health now
 * covers individual agents; this covers the machine they run on.
 *
 * Reports only. Restarting services, clearing disks and renewing certificates
 * are production actions, and the brief keeps those with a human.
 */
class DevOpsMonitorAgent extends BaseAgent
{
    protected function key(): string { return 'devops_monitor'; }

    private const SSL_WARN_DAYS     = 21;
    private const SSL_CRITICAL_DAYS = 7;
    private const DISK_WARN_PCT     = 85;
    private const DISK_CRITICAL_PCT = 95;
    private const LOG_WARN_MB       = 500;

    protected function run(): AgentResult
    {
        $findings = array_merge(
            $this->checkCertificate(),
            $this->checkDisk(),
            $this->checkLogs(),
            $this->checkDatabase(),
            $this->checkCronIsFiring(),
        );

        foreach ($findings as $f) {
            $f['severity'] === 'critical'
                ? $this->error("[{$f['severity']}] {$f['title']} — {$f['detail']}")
                : $this->warning("[{$f['severity']}] {$f['title']} — {$f['detail']}");
        }

        $critical = array_values(array_filter($findings, fn ($f) => $f['severity'] === 'critical'));

        foreach ($critical as $f) {
            \App\Services\EventBus::emit('PAGE_DOWN', $f, null, 'critical', $this->key());
        }

        return AgentResult::success(
            $findings
                ? sprintf('%d finding(s), %d critical', count($findings), count($critical))
                : 'Infrastructure healthy',
            ['findings' => $findings, 'critical' => count($critical)],
        );
    }

    protected function handlesTasks(): bool
    {
        return true;
    }

    protected function runTask(AgentTask $task): AgentResult
    {
        return $this->run();
    }

    /**
     * Certificate expiry.
     *
     * An expired certificate takes the whole site off the internet for every
     * visitor at once, and the warning window is the only thing between a
     * renewal hiccup and an outage.
     */
    private function checkCertificate(): array
    {
        $ctx = stream_context_create(['ssl' => ['capture_peer_cert' => true, 'verify_peer' => false, 'verify_peer_name' => false]]);
        $fp  = @stream_socket_client('ssl://techgeekstudio.com:443', $errno, $errstr, 15,
            STREAM_CLIENT_CONNECT, $ctx);

        if (! $fp) {
            return [[
                'check'    => 'ssl',
                'severity' => 'critical',
                'title'    => 'Could not open a TLS connection',
                'detail'   => "{$errstr} ({$errno})",
                'fix'      => 'check the site is up and the certificate is installed',
            ]];
        }

        $params = stream_context_get_params($fp);
        fclose($fp);

        $cert = openssl_x509_parse($params['options']['ssl']['peer_certificate'] ?? null);
        if (! $cert || empty($cert['validTo_time_t'])) {
            return [];
        }

        $days = (int) floor(($cert['validTo_time_t'] - time()) / 86400);

        if ($days <= self::SSL_CRITICAL_DAYS) {
            $sev = 'critical';
        } elseif ($days <= self::SSL_WARN_DAYS) {
            $sev = 'warning';
        } else {
            return [];
        }

        return [[
            'check'    => 'ssl',
            'severity' => $sev,
            'title'    => 'TLS certificate expiring',
            'detail'   => "{$days} day(s) remaining (expires " . date('Y-m-d', $cert['validTo_time_t']) . ')',
            'fix'      => 'confirm auto-renewal ran, or renew in hPanel',
        ]];
    }

    private function checkDisk(): array
    {
        $total = @disk_total_space(base_path());
        $free  = @disk_free_space(base_path());

        if (! $total || ! $free) {
            return [];
        }

        $usedPct = (int) round((1 - $free / $total) * 100);

        if ($usedPct < self::DISK_WARN_PCT) {
            return [];
        }

        return [[
            'check'    => 'disk',
            'severity' => $usedPct >= self::DISK_CRITICAL_PCT ? 'critical' : 'warning',
            'title'    => 'Disk filling up',
            'detail'   => "{$usedPct}% used",
            'fix'      => 'clear old logs and backups; a full disk stops writes, uploads and the database',
        ]];
    }

    /** Log growth, which is the usual cause of a disk filling quietly. */
    private function checkLogs(): array
    {
        $dir = storage_path('logs');

        if (! is_dir($dir)) {
            return [];
        }

        $bytes = 0;
        foreach (glob("{$dir}/*") ?: [] as $f) {
            $bytes += is_file($f) ? (filesize($f) ?: 0) : 0;
        }

        $mb = (int) round($bytes / 1048576);

        if ($mb < self::LOG_WARN_MB) {
            return [];
        }

        return [[
            'check'    => 'logs',
            'severity' => 'warning',
            'title'    => 'Log directory is large',
            'detail'   => "{$mb} MB in storage/logs",
            'fix'      => 'rotate or truncate; set LOG_DAILY_DAYS to cap retention',
        ]];
    }

    private function checkDatabase(): array
    {
        try {
            DB::select('select 1');

            return [];
        } catch (\Throwable $e) {
            return [[
                'check'    => 'database',
                'severity' => 'critical',
                'title'    => 'Database is not answering',
                'detail'   => mb_substr($e->getMessage(), 0, 160),
                'fix'      => 'check the database service and credentials in hPanel',
            ]];
        }
    }

    /**
     * Is cron still firing at all?
     *
     * Judged by the freshest last_run_at across the fleet rather than by any
     * one agent, since an individual agent can be legitimately idle for days.
     * If nothing at all has run recently, the scheduler itself has stopped —
     * the failure that went unnoticed for 96 days.
     */
    private function checkCronIsFiring(): array
    {
        $freshest = AgentRun::where('enabled', true)->max('last_run_at');

        if (! $freshest) {
            return [[
                'check'    => 'cron',
                'severity' => 'critical',
                'title'    => 'No agent has ever recorded a run',
                'detail'   => 'the cron entry may never have been installed',
                'fix'      => 'add the agents:run entry in hPanel',
            ]];
        }

        $minutes = (int) abs(now()->diffInMinutes(\Illuminate\Support\Carbon::parse($freshest)));

        // The runner fires every 5 minutes; an hour of total silence across
        // every enabled agent means the scheduler, not an agent, has stopped.
        if ($minutes < 60) {
            return [];
        }

        return [[
            'check'    => 'cron',
            'severity' => 'critical',
            'title'    => 'Cron appears to have stopped',
            'detail'   => "no enabled agent has run for {$minutes} minutes",
            'fix'      => 'check the hPanel cron entry for agents:run',
        ]];
    }
}
