<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Serves the business's Google reviews to the (static) frontend.
 *
 * Why server-side: the Places API key must never ship to the browser, and the
 * API bills per call — so we fetch once, cache, and hand the frontend a clean,
 * safe payload. Reviews trickle in over days, so a few-hour cache is "live"
 * enough while keeping cost ~free and staying well inside rate limits.
 *
 * Requires (config/services.php ← .env):
 *   GOOGLE_PLACES_API_KEY  — Google Cloud key with "Places API" enabled
 *   GOOGLE_PLACE_ID        — the Place ID of the Google Business Profile
 *
 * Returns { configured:false, reviews:[] } until both are set, so the frontend
 * simply renders nothing — no errors, no fake data.
 *
 * NOTE: Google's Place Details endpoint returns at most 5 reviews (Google
 * chooses which). Showing all reviews requires the Business Profile API
 * (OAuth + Google approval).
 */
class GoogleReviewsController extends Controller
{
    private const CACHE_KEY = 'google_reviews_payload';
    private const CACHE_TTL = 21600; // 6 hours

    public function index()
    {
        $key     = config('services.google_places.key');
        $placeId = config('services.google_places.place_id');

        if (empty($key) || empty($placeId)) {
            return response()->json([
                'configured' => false,
                'reviews'    => [],
                'message'    => 'Google reviews not configured yet (missing GOOGLE_PLACES_API_KEY / GOOGLE_PLACE_ID).',
            ]);
        }

        $payload = Cache::remember(self::CACHE_KEY, self::CACHE_TTL, function () use ($key, $placeId) {
            return $this->fetchFromGoogle($key, $placeId);
        });

        // Never cache a failure for 6h — retry on the next request instead.
        if (($payload['configured'] ?? false) === false) {
            Cache::forget(self::CACHE_KEY);
        }

        return response()->json($payload);
    }

    /** Force a refresh (admin-triggered) — bypasses the cache. */
    public function refresh()
    {
        Cache::forget(self::CACHE_KEY);
        return $this->index();
    }

    private function fetchFromGoogle(string $key, string $placeId): array
    {
        try {
            $res = Http::timeout(10)->get('https://maps.googleapis.com/maps/api/place/details/json', [
                'place_id' => $placeId,
                'fields'   => 'name,rating,user_ratings_total,reviews,url',
                'reviews_sort' => 'newest',
                'key'      => $key,
            ]);

            if (! $res->successful()) {
                Log::warning('[GoogleReviews] HTTP ' . $res->status());
                return ['configured' => false, 'reviews' => [], 'message' => 'Google API request failed.'];
            }

            $data = $res->json();
            if (($data['status'] ?? '') !== 'OK') {
                Log::warning('[GoogleReviews] status=' . ($data['status'] ?? 'unknown') . ' ' . ($data['error_message'] ?? ''));
                return ['configured' => false, 'reviews' => [], 'message' => $data['error_message'] ?? ($data['status'] ?? 'Google API error')];
            }

            $result = $data['result'] ?? [];

            // Only pass through what we display — never echo raw API data.
            $reviews = collect($result['reviews'] ?? [])
                ->filter(fn ($r) => ! empty($r['text']))       // skip rating-only reviews
                ->map(fn ($r) => [
                    'author'      => $r['author_name'] ?? 'Google user',
                    'photo'       => $r['profile_photo_url'] ?? null,
                    'rating'      => (int) ($r['rating'] ?? 0),
                    'text'        => $r['text'] ?? '',
                    'relative'    => $r['relative_time_description'] ?? '',
                    'time'        => $r['time'] ?? null,
                    'author_url'  => $r['author_url'] ?? null,
                ])
                ->values()
                ->all();

            return [
                'configured'   => true,
                'name'         => $result['name'] ?? null,
                'rating'       => $result['rating'] ?? null,
                'total'        => $result['user_ratings_total'] ?? 0,
                'profile_url'  => $result['url'] ?? null,   // link back to Google (required by ToS)
                'reviews'      => $reviews,
                'fetched_at'   => now()->toIso8601String(),
            ];
        } catch (\Throwable $e) {
            Log::error('[GoogleReviews] ' . $e->getMessage());
            return ['configured' => false, 'reviews' => [], 'message' => 'Google reviews temporarily unavailable.'];
        }
    }
}
