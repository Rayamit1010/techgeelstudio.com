<?php

namespace App\Listeners;

use App\Support\AgentMailDigest;
use Illuminate\Mail\Events\MessageSending;

/**
 * Space outgoing mail so Hostinger stops throttling us.
 *
 * 17 of the 29 agents send their own email (19 call sites). A single
 * agents:run cycle therefore fires several messages back to back, and on
 * 2026-08-22 Hostinger's SMTP answered:
 *
 *   421 4.4.2 smtp.hostinger.com Error: timeout exceeded
 *
 * seo_content_gap failed outright and its report was lost. The agent was not
 * broken; the burst was. Shared hosting rate-limits SMTP aggressively.
 *
 * The proper fix is one digest instead of nineteen separate emails, and that
 * is on the roadmap. Until then this enforces a minimum gap between sends,
 * which costs a few seconds on a cron run nobody is watching and stops
 * reports being silently dropped.
 *
 * Deliberately in-process only: agents:run is a single sequential command, so
 * a static timestamp is sufficient and needs no cache or lock.
 */
class ThrottleOutgoingMail
{
    /** Minimum seconds between two outgoing messages. */
    private const MIN_GAP_SECONDS = 3;

    private static ?float $lastSentAt = null;

    public function handle(MessageSending $event): bool
    {
        // Inside agents:run, capture instead of send — one digest goes out at
        // the end. Returning false cancels this send. Deliberately scoped to
        // the runner so a lead notification from an HTTP request is never
        // swallowed into a digest that arrives hours later.
        if (AgentMailDigest::isCollecting()) {
            $msg  = $event->message;
            $body = $msg->getHtmlBody() ?: $msg->getTextBody() ?: '';
            AgentMailDigest::capture((string) $msg->getSubject(), (string) $body);

            return false;
        }

        if (self::$lastSentAt !== null) {
            $elapsed = microtime(true) - self::$lastSentAt;
            if ($elapsed < self::MIN_GAP_SECONDS) {
                // usleep takes microseconds; cap defensively so a clock jump
                // can never park a cron run for minutes.
                $wait = min(self::MIN_GAP_SECONDS, self::MIN_GAP_SECONDS - $elapsed);
                usleep((int) round($wait * 1_000_000));
            }
        }

        self::$lastSentAt = microtime(true);

        return true;
    }
}
