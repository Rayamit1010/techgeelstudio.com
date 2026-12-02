<?php

namespace App\Agents;

use App\Models\AgentTask;
use App\Models\AiUsage;
use App\Services\EventBus;
use App\Services\SearchConsoleService;
use Illuminate\Support\Facades\DB;

/**
 * Integration self-diagnostics.
 *
 * Answers one question continuously: which external services can this company
 * actually reach right now, and which only look reachable?
 *
 * That distinction is the whole point. A one-off audit on 2026-08-23 found
 * three integrations that appeared configured and were not:
 *
 *   - Search Console had every credential present and a refresh token Google
 *     had revoked
 *   - WhatsApp read its token with env(), which returns null once config is
 *     cached, so it authenticated with an empty string
 *   - The Search Console OAuth client had never contained the app's own
 *     callback URL, so the connect flow could not have worked
 *
 * Each would pass a "is the key set?" check. So this reports a status per
 * integration, and treats "declared but empty" and "present but rejected" as
 * distinct from "missing" — because they need different fixes.
 *
 * Never logs, stores or emits a credential value. Presence and outcome only.
 */
class IntegrationHealthAgent extends BaseAgent
{
    protected function key(): string { return 'integration_health'; }

    /** Integrations without which a defined business capability is dead. */
    private const P0 = ['database', 'ai_provider', 'smtp'];

    protected function run(): AgentResult
    {
        $checks = [
            'database'       => $this->checkDatabase(),
            'ai_provider'    => $this->checkAiProviders(),
            'smtp'           => $this->checkSmtp(),
            'search_console' => $this->checkSearchConsole(),
            'whatsapp'       => $this->checkConfigured('services.whatsapp.token', 'WhatsApp Business'),
            'meta_social'    => $this->checkConfigured('services.facebook.page_token', 'Facebook publishing'),
            'ga4'            => $this->checkConfigured('services.analytics.property_id', 'Google Analytics 4'),
            'places'         => $this->checkConfigured('services.google_places.key', 'Google Places'),
        ];

        $broken = [];

        foreach ($checks as $name => $c) {
            $line = sprintf('%s: %s — %s', $name, strtoupper($c['status']), $c['detail']);

            match ($c['status']) {
                'healthy'    => $this->info($line),
                'missing'    => $this->info($line),   // absent on purpose is not a fault
                default      => $this->warning($line),
            };

            // Only a P0 that is genuinely broken, not merely unconfigured, is
            // worth waking someone for. A missing Meta token has never sent a
            // message and is not an incident.
            if (in_array($name, self::P0, true) && $c['status'] === 'broken') {
                $broken[$name] = $c;
            }
        }

        foreach ($broken as $name => $c) {
            $this->raiseOnce($name, $c);
        }

        $healthy = count(array_filter($checks, fn ($c) => $c['status'] === 'healthy'));

        return AgentResult::success(
            $broken
                ? sprintf('%d integration(s) BROKEN: %s', count($broken), implode(', ', array_keys($broken)))
                : sprintf('%d of %d integrations healthy, none broken', $healthy, count($checks)),
            ['checks' => $checks, 'broken' => array_keys($broken)],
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

    private function checkDatabase(): array
    {
        try {
            DB::select('select 1');

            return ['status' => 'healthy', 'detail' => 'responding'];
        } catch (\Throwable $e) {
            return ['status' => 'broken', 'detail' => mb_substr($e->getMessage(), 0, 140)];
        }
    }

    /**
     * Judged on recorded outcomes, not on whether keys exist.
     *
     * Four of five providers had keys and could not complete a call — expired
     * credit, an invalid key, a decommissioned model. Key presence proves
     * nothing.
     */
    private function checkAiProviders(): array
    {
        $since = now()->subDay();

        $rows = AiUsage::where('created_at', '>=', $since)
            ->where('provider', '!=', 'cache')
            ->select('provider', DB::raw('SUM(success = 1) ok'), DB::raw('SUM(success = 0) failed'))
            ->groupBy('provider')->get();

        if ($rows->isEmpty()) {
            return ['status' => 'unknown', 'detail' => 'no AI calls in 24h to judge from'];
        }

        $working = $rows->filter(fn ($r) => (int) $r->ok > 0)->pluck('provider')->all();
        $failing = $rows->filter(fn ($r) => (int) $r->ok === 0 && (int) $r->failed > 0)->pluck('provider')->all();

        if (! $working) {
            return ['status' => 'broken', 'detail' => 'every provider failed: ' . implode(', ', $failing)];
        }

        // Paused providers are no longer called, so they stop appearing as
        // failures. Name them, or a provider out of credit would vanish from
        // the report instead of staying on it.
        $paused = \App\Services\AiProviderService::breakerStatus();

        return [
            'status' => 'healthy',
            'detail' => 'working: ' . implode(', ', $working)
                . ($failing ? '; failing: ' . implode(', ', $failing) : '')
                . ($paused ? '; paused: ' . implode(', ', array_map(
                    fn ($p, $s) => "{$p} ({$s['resumes_in']})", array_keys($paused), $paused
                )) : ''),
        ];
    }

    /** Judged on whether recent sends actually left, not on config presence. */
    private function checkSmtp(): array
    {
        if (blank(config('mail.mailers.smtp.username'))) {
            return ['status' => 'missing', 'detail' => 'no SMTP username configured'];
        }

        $failed = DB::table('agent_logs')
            ->where('created_at', '>=', now()->subDay())
            ->where('message', 'like', '%mail%')
            ->where('level', 'error')->count();

        return $failed > 0
            ? ['status' => 'degraded', 'detail' => "{$failed} mail error(s) logged in 24h"]
            : ['status' => 'healthy', 'detail' => 'no mail errors in 24h'];
    }

    private function checkSearchConsole(): array
    {
        $gsc    = app(SearchConsoleService::class);
        $status = $gsc->status();

        return match ($status) {
            SearchConsoleService::OK             => ['status' => 'healthy', 'detail' => 'returning data'],
            SearchConsoleService::NOT_CONFIGURED => ['status' => 'missing', 'detail' => 'never connected'],
            default => [
                'status' => 'broken',
                'detail' => 'credentials present but rejected: ' . ($gsc->lastError() ?? 'unknown')
                          . ' — reconnect needs the account owner',
            ],
        };
    }

    /**
     * Presence check for integrations with no safe read-only probe.
     *
     * Reports the value's absence, never anything about the value itself.
     */
    private function checkConfigured(string $path, string $label): array
    {
        // A path that does not exist in config/ returns null and reads as
        // "missing" — the right answer for the wrong reason, and it would keep
        // saying missing after the credential was set. Three of these probes
        // were checking invented paths until 2026-08-23.
        if (! \Illuminate\Support\Arr::has(config()->all(), $path)) {
            return ['status' => 'broken', 'detail' => "{$label}: config path '{$path}' does not exist"];
        }

        return filled(config($path))
            ? ['status' => 'configured', 'detail' => "{$label} credential present (not probed)"]
            : ['status' => 'missing', 'detail' => "{$label} not configured"];
    }

    /** One alert per integration per day. */
    private function raiseOnce(string $name, array $check): void
    {
        $marker = storage_path("app/integration-down-{$name}");

        if (is_file($marker) && date('Y-m-d', filemtime($marker)) === now()->toDateString()) {
            return;
        }

        EventBus::emit('INTEGRATION_DOWN', [
            'integration' => $name,
            'status'      => $check['status'],
            'detail'      => $check['detail'],
        ], null, 'critical', $this->key());

        @touch($marker);
    }
}
