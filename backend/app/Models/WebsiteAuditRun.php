<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One run of the website audit checks against a public website. Stores the
 * site's host and its results only (no visitor data), so aggregate research
 * such as /research/ pages can be built from real runs.
 */
class WebsiteAuditRun extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['host', 'source', 'http_status', 'score', 'grade', 'checks', 'metrics'];

    protected $casts = [
        'checks'  => 'array',
        'metrics' => 'array',
    ];

    public static function record(array $report, string $source): self
    {
        $checks = [];
        foreach ($report['checks'] ?? [] as $c) {
            $checks[$c['label']] = $c['status'];
        }

        return static::create([
            'host'        => mb_substr(strtolower((string) parse_url((string) ($report['url'] ?? ''), PHP_URL_HOST)), 0, 190),
            'source'      => $source,
            'http_status' => (int) ($report['status'] ?? 0),
            'score'       => (int) ($report['score'] ?? 0),
            'grade'       => (string) ($report['grade'] ?? ''),
            'checks'      => $checks,
            'metrics'     => $report['metrics'] ?? [],
        ]);
    }
}
