<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Meta (Facebook) Conversions API — server-side events.
 *
 * Sends conversion events directly to Meta with hashed PII, so they survive
 * ad-blockers, iOS ITP, and missing browser pixels. Env-gated: no-ops (and
 * never throws) unless META_PIXEL_ID + META_CAPI_TOKEN are configured.
 *
 * This is the single source of truth for Meta CONVERSIONS (Lead, Purchase).
 * The browser Pixel (MarketingTags.tsx) still handles PageView/reach.
 */
class MetaCapiService
{
    private const GRAPH_VERSION = 'v21.0';

    public function configured(): bool
    {
        return (bool) config('services.meta.pixel_id') && (bool) config('services.meta.capi_token');
    }

    /**
     * @param array{
     *   email?:?string, phone?:?string, ip?:?string, user_agent?:?string,
     *   event_id?:?string, event_source_url?:?string, custom_data?:array
     * } $opts
     */
    public function track(string $eventName, array $opts = []): void
    {
        if (!$this->configured()) {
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
            $resp = Http::asJson()->post(
                'https://graph.facebook.com/' . self::GRAPH_VERSION . "/{$pixelId}/events?access_token={$token}",
                ['data' => [$event]]
            );
            if (!$resp->successful()) {
                Log::warning('Meta CAPI event failed', [
                    'event'  => $eventName,
                    'status' => $resp->status(),
                    'body'   => $resp->body(),
                ]);
            }
        } catch (\Throwable $e) {
            Log::warning('Meta CAPI error', ['event' => $eventName, 'error' => $e->getMessage()]);
        }
    }
}
