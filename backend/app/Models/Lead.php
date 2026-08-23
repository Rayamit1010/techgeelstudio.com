<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $fillable = [
        'name', 'email', 'phone', 'company', 'service_interest',
        'budget_range', 'message', 'source_page', 'source_type',
        'status', 'notes', 'score', 'priority', 'assigned_to', 'follow_up_at',
        'unsubscribed_at',
        'ai_potential', 'ai_urgency', 'ai_assessed_at',
    ];

    protected $casts = [
        'unsubscribed_at' => 'datetime',
        'follow_up_at'    => 'datetime',
        'ai_assessed_at'  => 'datetime',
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
        static::created(function (self $lead) {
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
    }
}
