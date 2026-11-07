<?php

namespace App\Console\Commands;

use App\Models\SocialPost;
use Illuminate\Console\Command;

/**
 * Record a post published by the Node social agent into `social_posts`.
 *
 * The agent (social-autopilot/) has always kept its own state in a history.json
 * file on disk, while /dashboard/social reads this table — so the dashboard sat
 * empty at 0 rows while the agent published every day. Two systems, one product.
 *
 * Invoked LOCALLY by the agent rather than over HTTP: both run on the same host
 * as the same user, so calling artisan directly avoids inventing a public
 * endpoint and a shared secret to guard it.
 *
 * Idempotent: re-running for the same date+platform updates rather than
 * duplicating, so a retry or a metrics backfill cannot double-count.
 *
 *   php artisan social:record --payload='{"date":"2026-08-14", ...}'
 *   cat post.json | php artisan social:record
 */
class SocialRecordCommand extends Command
{
    protected $signature = 'social:record {--payload= : JSON payload; omit to read STDIN}';

    protected $description = 'Record a published social post from the Node agent';

    public function handle(): int
    {
        $raw = $this->option('payload');
        if (! $raw) {
            $raw = stream_get_contents(STDIN) ?: '';
        }

        $data = json_decode(trim($raw), true);
        if (! is_array($data)) {
            $this->error('social:record expects a JSON object (--payload or STDIN).');
            return self::FAILURE;
        }

        $date = $data['date'] ?? now()->toDateString();
        $written = [];

        // One row per platform — the dashboard filters by platform, and FB and
        // IG carry different captions and different post ids.
        foreach (['facebook' => 'fbId', 'instagram' => 'igId', 'linkedin' => 'linkedinId', 'threads' => 'threadsId', 'twitter' => 'xId', 'youtube' => 'youtubeId'] as $platform => $idKey) {
            $externalId = $data[$idKey] ?? null;
            if (! $externalId) {
                continue;   // that network didn't publish; don't record a phantom
            }

            $caption = $data['captions'][$platform] ?? ($data['caption'] ?? '');

            $post = SocialPost::updateOrCreate(
                // Natural key: the agent posts at most once per platform per day.
                ['platform' => $platform, 'campaign_id' => substr('agent-' . $date, 0, 32)],
                [
                    'topic'       => mb_substr((string) ($data['headline'] ?? 'Daily post'), 0, 500),
                    'niche'       => mb_substr((string) ($data['category'] ?? ''), 0, 100) ?: null,
                    'content'     => (string) $caption,
                    'hook'        => mb_substr((string) ($data['hook'] ?? ''), 0, 500) ?: null,
                    'hashtags'    => $data['hashtags'] ?? null,
                    'media_url'   => mb_substr((string) ($data['mediaUrl'] ?? ''), 0, 500) ?: null,
                    'media_type'  => $data['mediaType'] ?? 'image',
                    'status'      => 'posted',
                    'posted_at'   => $data['ts'] ?? now(),
                    // Everything the agent knows that has no column of its own —
                    // pillar drives the learning loop, so it must survive here too.
                    'extra'       => [
                        'pillar'      => $data['pillar'] ?? null,
                        'research' => $data['research'] ?? null,
                        'event' => $data['event'] ?? null,
                        'source'      => $data['source'] ?? null,
                        'external_id' => $externalId,
                        'blog_slug'   => $data['blogSlug'] ?? null,
                        'slides'      => $data['slides'] ?? null,
                        'creative_version' => $data['creativeVersion'] ?? null,
                        'format'      => $data['format'] ?? ($data['mediaType'] ?? null),
                        'duration_seconds' => $data['durationSeconds'] ?? null,
                        'cta'         => $data['cta'] ?? null,
                        'creative_style' => $data['creativeStyle'] ?? null,
                    ],
                ]
            );
            $written[] = "{$platform}#{$post->id}";
        }

        if (! $written) {
            $this->warn('Nothing recorded — no platform post id in the payload.');
            return self::SUCCESS;   // not an error: a fully failed publish is valid input
        }

        $this->info('Recorded: ' . implode(', ', $written));
        return self::SUCCESS;
    }
}

