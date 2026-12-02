<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WebsiteAuditRun;
use App\Services\Audit\SsrfException;
use App\Services\WebsiteAuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/**
 * AuditController — public, on-demand on-page SEO audit (the AI Website Audit tool).
 * The fetch and the checks live in WebsiteAuditService (SSRF-guarded).
 */
class AuditController extends Controller
{
    public function __construct(private WebsiteAuditService $auditor) {}

    public function analyze(Request $request): JsonResponse
    {
        $data = $request->validate(['url' => 'required|string|max:500']);

        $url = $this->auditor->normalizeUrl($data['url']);
        if ($url === null) {
            return response()->json(['message' => 'Please enter a valid website URL (e.g. https://example.com).'], 422);
        }

        try {
            $report = $this->auditor->audit($url);
        } catch (SsrfException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        } catch (\Throwable $e) {
            Log::info('[Audit] fetch failed', ['url' => $url, 'error' => $e->getMessage()]);
            return response()->json([
                'message' => "We couldn't reach that site. Check the URL is public and try again.",
            ], 422);
        }

        // Aggregate research data: the audited site and its results only,
        // never who asked. A storage problem must not break the tool.
        try {
            WebsiteAuditRun::record($report, 'tool');
        } catch (\Throwable $e) {
            Log::warning('[Audit] could not store run', ['error' => $e->getMessage()]);
        }

        // Best-effort AI summary — the tool is fully functional without it.
        $report['summary'] = $this->aiSummary($report) ?? $this->ruleSummary($report);
        unset($report['metrics']);

        return response()->json($report);
    }

    private function ruleSummary(array $report): string
    {
        $c = $report['counts'];
        $issues = $c['fail'] + $c['warn'];
        if ($issues === 0) return "Excellent — your page passes all of our on-page checks. You're in great shape; talk to us about scaling traffic further.";
        return "We found {$c['fail']} critical issue(s) and {$c['warn']} improvement(s) on this page. Fixing the critical items first typically delivers the fastest ranking and conversion gains. Want our team to handle it for you?";
    }

    private function aiSummary(array $report): ?string
    {
        try {
            if (!class_exists(\App\Services\AiProviderService::class)) return null;
            $ai = app(\App\Services\AiProviderService::class);
            $top = array_slice(array_filter($report['checks'], fn ($c) => $c['status'] !== 'pass'), 0, 6);
            $lines = implode("\n", array_map(fn ($c) => "- {$c['label']}: {$c['detail']}", $top));
            $prompt = "Write a friendly, 2-3 sentence executive summary of this website's SEO health for a business owner. "
                . "Score: {$report['score']}/100 (grade {$report['grade']}). Key issues:\n{$lines}\n"
                . "Be encouraging but honest, and end by suggesting our team can help. Plain text only.";
            $out = $ai->generate($prompt, 'You are a concise, friendly SEO consultant.', 180);
            $out = trim((string) $out);
            return $out !== '' ? $out : null;
        } catch (\Throwable $e) {
            return null;
        }
    }
}
