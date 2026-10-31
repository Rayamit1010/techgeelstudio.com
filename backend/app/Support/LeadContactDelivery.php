<?php

namespace App\Support;

use App\Models\AgentOutbox;
use App\Models\Lead;
use Illuminate\Support\Facades\DB;

/** A prepared message is not an SMTP submission. */
final class LeadContactDelivery
{
    public static function blocked(Lead $lead, string $step): bool
    {
        if (! $lead->canReceiveFollowUp()) {
            return true;
        }

        // Pause at a pending/discarded touchpoint; do not regenerate AI copy
        // every run, or advance to the next step before a person reviews it.
        return AgentOutbox::where('lead_id', $lead->id)
            ->where('lead_step', $step)->where('channel', 'email')
            ->whereIn('status', [AgentOutbox::PENDING, AgentOutbox::DISCARDED, 'sending'])->exists();
    }

    public static function submitted(Lead $lead, string $step): void
    {
        DB::transaction(function () use ($lead, $step) {
            $current = Lead::whereKey($lead->id)->lockForUpdate()->first();
            if (! $current) {
                return;
            }
            $notes = (string) $current->notes;
            if (! str_contains($notes, '[' . $step . ':')) {
                $current->notes = trim($notes . ' [' . $step . ':' . now()->toDateTimeString() . ']');
            }
            if ($current->status === 'new') {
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
