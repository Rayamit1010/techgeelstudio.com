<?php

namespace App\Listeners;

use App\Agents\BaseAgent;
use App\Support\AgentMailDigest;
use Illuminate\Support\Facades\Log;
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
        if (! $this->autonomyPermitsSend($event)) {
            return false;
        }

        // Inside agents:run, capture instead of send — one digest goes out at
        // the end. Returning false cancels this send. Deliberately scoped to
        // the runner so a lead notification from an HTTP request is never
        // swallowed into a digest that arrives hours later.
        if (AgentMailDigest::isCollecting() && $this->isInternalReport($event)) {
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

    /**
     * Enforce the autonomy model at the point where it actually matters.
     *
     * config/agents.php marks nine agents level B — "prepares work, a human
     * approves" — because they can message customers. That marking was purely
     * descriptive: nothing read it, none of those agents has an auto_send
     * gate, and on 2026-08-23 all nine were found enabled. Nothing had reached
     * a customer only because there were no leads and no overdue invoices to
     * reach. The next real enquiry would have been emailed AI-written copy
     * nobody had read.
     *
     * So: a level-B agent may email the team, but not the outside world, until
     * its autonomy is raised to A deliberately. One chokepoint covers all 19
     * send sites, and cannot be undone by a database flag drifting.
     */
    private function autonomyPermitsSend(MessageSending $event): bool
    {
        $agent = BaseAgent::currentRecord();

        // Not inside an agent run - an HTTP-triggered lead notification, say.
        if (! $agent) {
            return true;
        }

        if (($agent->autonomy ?? 'A') !== 'B') {
            return true;
        }

        $external = array_values(array_filter(
            array_map(fn ($a) => strtolower($a->getAddress()), array_merge(
                $event->message->getTo(), $event->message->getCc(), $event->message->getBcc(),
            )),
            fn ($addr) => ! $this->isInternal($addr),
        ));

        if (! $external) {
            return true;
        }

        // Keep the draft for a person to send. Until 2026-09-14 it was only
        // logged here and lost - "a human approves" had nothing to approve.
        try {
            $draft = \App\Models\AgentOutbox::hold($agent->agent_key, $event->message);
        } catch (\Throwable $e) {
            $draft = null;
            Log::error('Could not hold blocked mail for approval', ['agent' => $agent->agent_key, 'error' => $e->getMessage()]);
        }

        Log::warning('Outbound mail held for approval (autonomy level B)', [
            'agent'      => $agent->agent_key,
            'recipients' => $external,
            'subject'    => (string) $event->message->getSubject(),
            'draft_id'   => $draft?->id,
            'review_at'  => '/dashboard/automation',
        ]);

        return false;
    }

    /** Our own people, who may be written to freely. */
    private function isInternal(string $address): bool
    {
        $ours = array_filter([
            strtolower((string) config('services.admin.email')),
            strtolower((string) config('services.admin.cc_email')),
        ]);

        return in_array($address, $ours, true) || str_ends_with($address, '@techgeekstudio.com');
    }

    private function isInternalReport(MessageSending $event): bool
    {
        $message = $event->message;
        // A customer touchpoint is never a report, even if its recipient is
        // our own address during a controlled delivery check.
        if ($message->getHeaders()->has('X-TGS-Lead-Id')) {
            return false;
        }
        $recipients = array_merge($message->getTo(), $message->getCc(), $message->getBcc());
        return $recipients !== [] && collect($recipients)
            ->every(fn ($address) => $this->isInternal($address->getAddress()));
    }
}

