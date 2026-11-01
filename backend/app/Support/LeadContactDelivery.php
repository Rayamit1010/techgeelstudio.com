<?php

namespace App\Support;

use App\Models\AgentOutbox;
use App\Models\Lead;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

/** A prepared message is not an SMTP submission. */
final class LeadContactDelivery
{
    private const BLOCKING_STATUSES = [AgentOutbox::PENDING, AgentOutbox::DISCARDED, 'sending', AgentOutbox::SENT];

    /** Exclude held/completed work before applying an agent's batch limit. */
    public static function available(Builder $query, string $step, string $channel = 'email'): Builder
    {
        return $query->whereNotExists(function ($outbox) use ($step, $channel) {
            $outbox->selectRaw('1')->from('agent_outbox')
                ->whereColumn('agent_outbox.lead_id', 'leads.id')
                ->where('lead_step', $step)->where('channel', $channel)
                ->whereIn('status', self::BLOCKING_STATUSES);
        });
    }

    public static function blocked(Lead $lead, string $step, string $channel = 'email'): bool
    {
        if (! $lead->canReceiveFollowUp()) {
            return true;
        }

        // Pause at a pending/discarded touchpoint; do not regenerate AI copy
        // every run, or advance to the next step before a person reviews it.
        return AgentOutbox::where('lead_id', $lead->id)
            ->where('lead_step', $step)->where('channel', $channel)
            ->whereIn('status', self::BLOCKING_STATUSES)->exists();
    }

    public static function completed(Lead $lead, string $step): bool
    {
        return str_contains((string) $lead->notes, '[' . $step . ':')
            || AgentOutbox::where('lead_id', $lead->id)->where('lead_step', $step)
                ->where('status', AgentOutbox::SENT)->exists();
    }

    /** Record channel intent without claiming that anything was submitted. */
    public static function requested(Lead $lead, string $step): void
    {
        self::remember($lead, $step, false);
    }

    public static function submitted(Lead $lead, string $step): void
    {
        self::remember($lead, $step, true);
    }

    private static function remember(Lead $lead, string $step, bool $submitted): void
    {
        DB::transaction(function () use ($lead, $step, $submitted) {
            $current = Lead::whereKey($lead->id)->lockForUpdate()->first();
            if (! $current) {
                return;
            }
            $notes = (string) $current->notes;
            if (! str_contains($notes, '[' . $step . ':')) {
                $current->notes = trim($notes . ' [' . $step . ':' . now()->toDateTimeString() . ']');
            }
            if ($submitted && $current->status === 'new') {
                $current->status = 'contacted';
            }
            $current->save();
        });
        $lead->refresh();
    }

    public static function headers($message, Lead $lead, string $step): void
    {
        $headers = $message->getSymfonyMessage()->getHeaders();
        $headers->addTextHeader('X-TGS-Lead-Id', (string) $lead->id);
        $headers->addTextHeader('X-TGS-Lead-Step', $step);
    }
}
