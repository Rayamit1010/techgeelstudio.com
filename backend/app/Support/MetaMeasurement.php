<?php

namespace App\Support;

use Illuminate\Http\Request;

final class MetaMeasurement
{
    public static function fromRequest(Request $request, bool $includeAdIds = false): array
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

        $metadata = [
            'consent' => true,
            'event_source_url' => 'https://techgeekstudio.com' . $path,
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
        ];
        if ($includeAdIds) {
            foreach (['fbc', 'fbp'] as $key) {
                $value = $request->input('meta_' . $key);
                if (is_string($value) && preg_match('/^fb\.[0-9]{1,3}\.[0-9]{13}\.[a-zA-Z0-9_-]{1,240}$/D', $value)) {
                    $metadata[$key] = $value;
                }
            }
        }
        return $metadata;
    }
}
