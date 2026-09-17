<?php

namespace App\Console\Commands;

use App\Models\WebsiteAuditRun;
use App\Services\WebsiteAuditService;
use Illuminate\Console\Command;

/**
 * Runs the website audit checks over a list of domains (one per line) and
 * writes every result, including failures, to a JSON file. Used for research
 * pages; each homepage is fetched once with the audit tool's identifying
 * User-Agent.
 *
 *   php artisan research:website-audit domains.txt --out=results.json
 */
class ResearchWebsiteAuditCommand extends Command
{
    protected $signature = 'research:website-audit
        {file : Text file with one domain per line}
        {--out= : Where to write the JSON results}
        {--store : Also save successful runs to website_audit_runs (source=research)}
        {--delay=250 : Milliseconds to wait between sites}
        {--retry-failed= : Re-run only the failed domains in this earlier results file and merge them in}';

    protected $description = 'Run the website audit checks across a list of domains for research';

    public function handle(WebsiteAuditService $auditor): int
    {
        $file = (string) $this->argument('file');
        if (!is_readable($file)) {
            $this->error("Cannot read {$file}");
            return self::FAILURE;
        }
        $domains = array_values(array_filter(array_map('trim', file($file)), fn ($l) => $l !== '' && !str_starts_with($l, '#')));
        $out = (string) ($this->option('out') ?: storage_path('app/research-website-audit-' . date('Ymd-His') . '.json'));
        $delay = max(0, (int) $this->option('delay'));

        $results = [];
        if ($previous = $this->option('retry-failed')) {
            $results = json_decode((string) file_get_contents($previous), true) ?: [];
            $failed = array_column(array_filter($results, fn ($r) => !$r['ok']), 'domain');
            $results = array_values(array_filter($results, fn ($r) => $r['ok']));
            $domains = array_values(array_intersect($domains, $failed));
        }
        $bar = $this->output->createProgressBar(count($domains));
        foreach ($domains as $domain) {
            $row = ['domain' => $domain, 'checked_at' => now()->toIso8601String()];
            try {
                $report = $this->auditWithFallback($auditor, $domain);
                $row += [
                    'ok'          => $report['status'] >= 200 && $report['status'] < 300,
                    'final_url'   => $report['url'],
                    'http_status' => $report['status'],
                    'score'       => $report['score'],
                    'grade'       => $report['grade'],
                    'checks'      => array_column($report['checks'], 'status', 'label'),
                    'metrics'     => $report['metrics'],
                ];
                if ($this->option('store') && $row['ok']) {
                    WebsiteAuditRun::record($report, 'research');
                }
            } catch (\Throwable $e) {
                $row += ['ok' => false, 'error' => mb_substr($e->getMessage(), 0, 200)];
            }
            $results[] = $row;
            file_put_contents($out, json_encode($results, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            $bar->advance();
            if ($delay) usleep($delay * 1000);
        }
        $bar->finish();
        $this->newLine();
        $ok = count(array_filter($results, fn ($r) => $r['ok']));
        $this->info("{$ok} of " . count($results) . " sites audited. Results: {$out}");

        return self::SUCCESS;
    }

    /**
     * Try the domain the way a visitor would reach it: https first, then the
     * www host, then plain http. Anything that answers (any status) counts.
     */
    private function auditWithFallback(WebsiteAuditService $auditor, string $domain): array
    {
        $last = null;
        foreach (["https://{$domain}/", "https://www.{$domain}/", "http://{$domain}/", "http://www.{$domain}/"] as $url) {
            try {
                return $auditor->audit($url);
            } catch (\Throwable $e) {
                $last = $e;
            }
        }
        throw $last;
    }
}
