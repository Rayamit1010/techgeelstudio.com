<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailCampaign;
use App\Models\EmailEvent;
use Illuminate\Http\Request;

/**
 * EmailTrackController
 *
 * Open + click tracking for email campaigns. Both endpoints are public (hit from
 * recipients' email clients) and fail-safe — a counter error never breaks the
 * pixel or the redirect.
 *
 * Click links are HMAC-signed at send time so this endpoint can't be abused as an
 * open redirect: only URLs we generated (signed with APP_KEY) are honored.
 */
class EmailTrackController extends Controller
{
    /** Public API base for building absolute tracking URLs inside emails. */
    private const API_BASE = 'https://techgeekstudio.com/api';

    /** 1x1 transparent GIF — returned by the open pixel. */
    private const PIXEL = 'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

    /** GET /api/email/track/open/{id} — count an open, return a 1x1 GIF. */
    public function open(int $id, Request $request)
    {
        $this->record($id, $request, 'open', null);

        return response(base64_decode(self::PIXEL), 200)
            ->header('Content-Type', 'image/gif')
            ->header('Content-Length', (string) strlen(base64_decode(self::PIXEL)))
            ->header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
            ->header('Pragma', 'no-cache');
    }

    /** GET /api/email/track/click?c=&u=&s= — count a click, redirect to the signed URL. */
    public function click(Request $request)
    {
        $url = (string) $request->query('u', '');
        $sig = (string) $request->query('s', '');
        $cid = (int) $request->query('c', 0);

        // Only honor URLs we signed — prevents open-redirect abuse.
        $valid = $url !== ''
            && preg_match('#^https?://#i', $url)
            && hash_equals(self::sign($url), $sig);

        if (!$valid) {
            return redirect('https://techgeekstudio.com');
        }

        if ($cid) {
            $this->record($cid, $request, 'click', $url);
        }

        return redirect()->away($url);
    }

    /**
     * Record a tracking hit: bump the campaign's aggregate counter and log an
     * EmailEvent (with per-recipient attribution when the signed recipient token
     * is valid) for unique-rate + per-link reporting. Fully fail-safe.
     */
    private function record(int $campaignId, Request $request, string $type, ?string $url): void
    {
        try {
            EmailCampaign::whereKey($campaignId)->increment($type === 'open' ? 'open_count' : 'click_count');
        } catch (\Throwable $e) {
            // never let tracking break the pixel/redirect
        }

        // Attribute to a recipient only if the signed token checks out.
        $leadId = (int) $request->query('l', 0);
        $rt     = (string) $request->query('rt', '');
        $validLead = ($leadId > 0 && hash_equals(self::recipientToken($campaignId, $leadId), $rt)) ? $leadId : null;

        try {
            EmailEvent::create([
                'campaign_id' => $campaignId,
                'lead_id'     => $validLead,
                'type'        => $type,
                'url'         => $url ? substr($url, 0, 1000) : null,
                'ip'          => $request->ip(),
                'user_agent'  => substr((string) $request->userAgent(), 0, 500),
                'created_at'  => now(),
            ]);
        } catch (\Throwable $e) {
            // logging is best-effort
        }
    }

    /** Per-recipient token proving a hit belongs to a specific lead in a campaign. */
    public static function recipientToken(int $campaignId, int $leadId): string
    {
        return substr(hash_hmac('sha256', $campaignId . '|' . $leadId, (string) config('app.key')), 0, 32);
    }

    /** Query-string fragment ("l=..&rt=..") injected per recipient at send time. */
    public static function recipientParam(int $campaignId, int $leadId): string
    {
        return 'l=' . $leadId . '&rt=' . self::recipientToken($campaignId, $leadId);
    }

    /** Tamper-proof signature for a click target. */
    public static function sign(string $url): string
    {
        return hash_hmac('sha256', $url, (string) config('app.key'));
    }

    /** Build a signed click-tracking URL for a campaign + target. */
    public static function clickUrl(int $campaignId, string $url): string
    {
        return self::API_BASE . '/email/track/click?c=' . $campaignId
            . '&u=' . urlencode($url)
            . '&s=' . self::sign($url);
    }

    /**
     * Add open + click tracking to a campaign's HTML.
     * Run ONCE per campaign (before per-recipient token replacement). Rewrites
     * http(s) `href` links through the click tracker and appends the open pixel.
     * Leaves token placeholders (e.g. {{unsubscribe}}) and the tracker's own URLs
     * untouched.
     */
    public static function injectTracking(string $html, int $campaignId): string
    {
        $html = preg_replace_callback(
            '/href="(https?:\/\/[^"]+)"/i',
            function ($m) use ($campaignId) {
                $url = $m[1];
                if (str_contains($url, '/api/email/track/') || str_contains($url, '/api/unsubscribe')) {
                    return $m[0];
                }
                // {{rid}} is filled per recipient at send time (l=..&rt=..).
                return 'href="' . self::clickUrl($campaignId, $url) . '&{{rid}}"';
            },
            $html
        ) ?? $html;

        $pixel = '<img src="' . self::API_BASE . '/email/track/open/' . $campaignId
               . '?{{rid}}" width="1" height="1" alt="" style="display:none;max-height:0;overflow:hidden">';

        if (stripos($html, '</body>') !== false) {
            return str_ireplace('</body>', $pixel . '</body>', $html);
        }
        return $html . $pixel;
    }
}
