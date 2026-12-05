<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $fillable = [
        'name', 'email', 'phone', 'company', 'service_interest',
        'budget_range', 'message', 'source_page', 'source_type',
        'status', 'notes', 'score', 'priority', 'assigned_to', 'follow_up_at',
        'unsubscribed_at', 'is_test',
        'ai_potential', 'ai_urgency', 'ai_assessed_at',
        // Qualification (two-step form)
        'website', 'goal', 'customer_notes',
        'submission_key', 'submission_fingerprint',
        // Attribution: where the lead came from. See App\Support\LeadAttribution.
        'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
        'gclid', 'fbclid', 'referrer', 'landing_page', 'first_landing_page', 'channel',
        // Deal outcome, so revenue can be reported per channel.
        'deal_value', 'quote_currency', 'deal_currency', 'won_at',
    ];

    /** The sales pipeline, in order. 'lost' can follow any stage. */
    public const STATUSES = ['new', 'contacted', 'qualified', 'meeting_booked', 'proposal_sent', 'negotiation', 'won', 'lost'];

    /** Stages where the lead is still being worked. */
    public const ACTIVE_STATUSES = ['new', 'contacted', 'qualified', 'meeting_booked', 'proposal_sent', 'negotiation'];

    protected $hidden = ['submission_key', 'submission_fingerprint'];

    protected $casts = [
        'is_test'         => 'boolean',
        'unsubscribed_at' => 'datetime',
        'follow_up_at'    => 'datetime',
        'ai_assessed_at'  => 'datetime',
        'won_at'          => 'datetime',
        'deal_value'      => 'decimal:2',
    ];

    /**
     * Raise NEW_LEAD however the lead arrived.
     *
     * Four different places create leads — the contact form, the newsletter
     * signup, the WhatsApp webhook and the chatbot. Emitting from each of them
     * would work today and quietly miss the fifth one somebody adds later, so
     * this hangs off the model instead.
     */
    protected static function booted(): void
    {
        static::creating(function (self $lead) {
            // Explicit operator test markers; ordinary names containing Test
            // remain real prospects. Public forms cannot set is_test directly.
            if (preg_match('/^TGS (?:DELIVERY TEST|CONTACT HEALTH CHECK)\b/i', trim((string) $lead->name))) {
                $lead->is_test = true;
            }
        });

        static::created(function (self $lead) {
            if ($lead->is_test) {
                return;
            }
            try {
                \App\Services\EventBus::emit(
                    'NEW_LEAD',
                    [
                        'lead_id'          => $lead->id,
                        'name'             => $lead->name,
                        'email'            => $lead->email,
                        'service_interest' => $lead->service_interest,
                        'source_type'      => $lead->source_type,
                        'source_page'      => $lead->source_page,
                    ],
                    null,
                    // A newsletter signup is not the same event as somebody
                    // asking for a quote, and should not page anyone.
                    $lead->source_type === 'newsletter' ? 'info' : 'warning',
                    'lead_model',
                );
            } catch (\Throwable $e) {
                // Capturing the lead is what matters. A bus failure must never
                // turn a submitted form into a lost enquiry.
                \Illuminate\Support\Facades\Log::error('NEW_LEAD emit failed', [
                    'lead_id' => $lead->id,
                    'error'   => $e->getMessage(),
                ]);
            }
        });

        // Qualification is set by hand in the dashboard. The proposal agent
        // used to poll every 30 minutes for it; now it is told.
        static::updated(function (self $lead) {
            if ($lead->is_test || ! $lead->wasChanged('status') || $lead->status !== 'qualified') {
                return;
            }

            try {
                \App\Services\EventBus::emit('LEAD_QUALIFIED', [
                    'lead_id' => $lead->id,
                    'email'   => $lead->email,
                ], null, 'info', 'lead_model');
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::error('LEAD_QUALIFIED emit failed', ['lead_id' => $lead->id, 'error' => $e->getMessage()]);
            }
        });
    }

    public function scopeProspects($query)
    {
        return $query->where('is_test', false);
    }

    public function canReceiveFollowUp(): bool
    {
        return ! $this->is_test && ! $this->unsubscribed_at
            && ! in_array($this->status, ['won', 'lost', 'converted'], true);
    }
}

