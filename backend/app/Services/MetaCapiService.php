<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Meta (Facebook) Conversions API — server-side events.
 *
 * Sends consented conversion events directly to Meta. No-ops unless
 * META_PIXEL_ID and META_CAPI_TOKEN are configured.
 *
 * This is the single source of truth for Meta CONVERSIONS (Lead, Purchase).
 * The browser Pixel (MarketingTags.tsx) still handles PageView/reach.
 */
class MetaCapiService
{
    private const GRAPH_VERSION = 'v21.0';

    public function configured(): bool
    {
        return preg_match('/^[0-9]{8,22}$/D', (string) config('services.meta.pixel_id')) === 1
            && (bool) config('services.meta.capi_token');
    }

    /**
     * @param array{
     *   email?:?string, phone?:?string, ip?:?string, user_agent?:?string,
     *   consent?:bool, fbc?:?string, fbp?:?string, event_id?:?string, event_source_url?:?string, custom_data?:array
     * } $opts
     */
    public function track(string $eventName, array $opts = []): void
    {
        if (($opts['consent'] ?? false) !== true || ! $this->configured()) {
            return;
        }

        $pixelId = config('services.meta.pixel_id');
        $token   = config('services.meta.capi_token');

        $userData = [];
        if (!empty($opts['email'])) {
            $userData['em'] = [hash('sha256', strtolower(trim($opts['email'])))];
        }
        if (!empty($opts['phone'])) {
            $phone = preg_replace('/[^0-9]/', '', (string) $opts['phone']);
            if ($phone !== '') {
                $userData['ph'] = [hash('sha256', $phone)];
            }
        }
        if (!empty($opts['ip']))         $userData['client_ip_address'] = $opts['ip'];
        if (!empty($opts['user_agent'])) $userData['client_user_agent'] = $opts['user_agent'];

        foreach (['fbc', 'fbp'] as $key) {
            if (isset($opts[$key])) $userData[$key] = $opts[$key];
        }

        $event = [
            'event_name'    => $eventName,
            'event_time'    => time(),
            'action_source' => 'website',
            'user_data'     => $userData,
        ];
        if (!empty($opts['event_id']))         $event['event_id']         = $opts['event_id'];
        if (!empty($opts['event_source_url'])) $event['event_source_url'] = $opts['event_source_url'];
        if (!empty($opts['custom_data']))      $event['custom_data']      = $opts['custom_data'];

        try {
            $resp = Http::asJson()->withToken($token)->connectTimeout(2)->timeout(4)->post(
                'https://graph.facebook.com/' . self::GRAPH_VERSION . "/{$pixelId}/events",
                ['data' => [$event]]
            );
            if (!$resp->successful()) {
                Log::warning('Meta CAPI event failed', [
                    'event'  => $eventName,
                    'status' => $resp->status(),
                ]);
            }
        } catch (\Throwable $e) {
            Log::warning('Meta CAPI error', ['event' => $eventName, 'exception' => $e::class]);
        }
    }
}
