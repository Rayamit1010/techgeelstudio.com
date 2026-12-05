<?php

namespace App\Support;

use Illuminate\Http\Request;

final class MetaMeasurement
{
    public static function fromRequest(Request $request): array
    {
        if ($request->input('meta_consent') !== true) {
            return [];
        }

        // Build a first-party source from a bounded path only. Do not forward
        // query strings, foreign hosts, referrer tokens or private locations.
        $path = $request->input('meta_path');
        if (! is_string($path) || strlen($path) > 241 || str_contains($path, '//')
            || ! preg_match('~^/(?:[a-zA-Z0-9/-]+)?$~D', $path)) {
            return [];
        }
        $top = explode('/', $path)[1];
        $public = ['', 'about', 'australia', 'blog', 'contact', 'free-audit', 'free-google-ads-audit',
            'free-local-seo-audit', 'free-ppc-budget-template', 'free-seo-checklist', 'free-website-audit',
            'guides', 'industries', 'locations', 'partners', 'portfolio', 'pricing', 'research',
            'resources', 'services', 'technologies', 'testimonials', 'tools', 'uae', 'uk', 'us'];
        if (! in_array($top, $public, true) && $path !== '/checkout') {
            return [];
        }

        return [
            'consent' => true,
            'event_source_url' => 'https://techgeekstudio.com' . $path,
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
        ];
    }
}
