<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmailCampaign;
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
    public function open(int $id)
    {
        try {
            EmailCampaign::whereKey($id)->increment('open_count');
        } catch (\Throwable $e) {
            // never let tracking break the pixel
        }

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

        try {
            if ($cid) {
                EmailCampaign::whereKey($cid)->increment('click_count');
            }
        } catch (\Throwable $e) {
            // never let tracking break the redirect
        }

        return redirect()->away($url);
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
                return 'href="' . self::clickUrl($campaignId, $url) . '"';
            },
            $html
        ) ?? $html;

        $pixel = '<img src="' . self::API_BASE . '/email/track/open/' . $campaignId
               . '" width="1" height="1" alt="" style="display:none;max-height:0;overflow:hidden">';

        if (stripos($html, '</body>') !== false) {
            return str_ireplace('</body>', $pixel . '</body>', $html);
        }
        return $html . $pixel;
    }
}
