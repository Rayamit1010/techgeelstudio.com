<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * One backlink opportunity, from discovery through to a verified live link.
 *
 * Identity is the (domain, source_url, target_url) triple, hashed. Always go
 * through record() to write one — it is what makes a re-run update an existing
 * row instead of accruing a duplicate every day.
 */
class LinkOpportunity extends Model
{
    protected $fillable = [
        'domain', 'source_url', 'target_url', 'dedup_hash',
        'opportunity_type', 'link_type', 'status',
        'quality_score', 'score_breakdown', 'ai_citation_value', 'reject_reason',
        'contact', 'contact_method', 'anchor_suggestion',
        'first_contact_at', 'follow_up_at', 'follow_up_count', 'response',
        'link_acquired', 'link_url', 'observed_anchor', 'observed_rel',
        'link_verified_at', 'link_lost_at', 'verify_failures',
        'notes', 'last_checked_at',
    ];

    protected $casts = [
        'score_breakdown'  => 'array',
        'link_acquired'    => 'boolean',
        'first_contact_at' => 'datetime',
        'follow_up_at'     => 'datetime',
        'link_verified_at' => 'datetime',
        'link_lost_at'     => 'datetime',
        'last_checked_at'  => 'datetime',
    ];

    /** Statuses an opportunity moves through (brief §12). */
    public const STATUSES = [
        'DISCOVERED', 'QUALIFIED', 'APPROVED', 'OUTREACH_READY', 'CONTACTED',
        'FOLLOW_UP', 'RESPONDED', 'NEGOTIATING', 'WON', 'LOST', 'REJECTED',
        'MONITORING',
    ];

    public static function hashFor(string $domain, string $sourceUrl, string $targetUrl): string
    {
        return hash('sha256', mb_strtolower(trim($domain)) . '|'
            . mb_strtolower(trim($sourceUrl)) . '|' . mb_strtolower(trim($targetUrl)));
    }

    /**
     * Insert or update by the dedup triple.
     *
     * Never overwrites a status that has moved past discovery, so a nightly
     * re-run cannot reset a contacted or won opportunity back to DISCOVERED —
     * "never lose historical information" is the brief's rule and a blind
     * updateOrCreate would break it.
     */
    public static function record(array $attrs): self
    {
        $hash = self::hashFor($attrs['domain'], $attrs['source_url'], $attrs['target_url']);
        $existing = self::where('dedup_hash', $hash)->first();

        if (! $existing) {
            return self::create($attrs + ['dedup_hash' => $hash, 'last_checked_at' => now()]);
        }

        if ($existing->status !== 'DISCOVERED') {
            unset($attrs['status']);
        }
        // Outreach history and verification are owned by their own workflows.
        unset($attrs['contact'], $attrs['first_contact_at'], $attrs['follow_up_count'],
              $attrs['response'], $attrs['link_acquired'], $attrs['link_verified_at']);

        $existing->fill($attrs + ['last_checked_at' => now()])->save();

        return $existing;
    }

    public function scopeLive($q) { return $q->where('link_acquired', true)->whereNull('link_lost_at'); }
    public function scopeActionable($q) { return $q->whereIn('status', ['QUALIFIED', 'APPROVED', 'OUTREACH_READY']); }
}
