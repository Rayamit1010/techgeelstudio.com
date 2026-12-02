<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The backlink opportunity pipeline.
 *
 * This is the one piece of genuinely missing infrastructure for off-page SEO:
 * every other agent's state lives in agent_runs.config or a tagged note, which
 * cannot express a record that moves through statuses, carries a score, must be
 * de-duplicated across runs, and has to survive months of follow-up.
 *
 * The unique key is (domain, source_url, target_url) — the brief's dedup rule.
 * A domain may legitimately offer several opportunities (a resource page and a
 * guest post), and the same source page may be worth linking to two different
 * target URLs, so none of the three alone is the identity.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('link_opportunities', function (Blueprint $table) {
            $table->id();

            // ── Identity ────────────────────────────────────────────────────
            $table->string('domain', 190);
            $table->string('source_url', 500);
            $table->string('target_url', 500);
            // MySQL indexes cap at 3072 bytes and these three exceed it, so the
            // uniqueness is enforced on a hash of the triple instead. Generated
            // in PHP (not a virtual column) to keep the DB portable for tests.
            $table->char('dedup_hash', 64)->unique();

            // ── Classification ──────────────────────────────────────────────
            // Deliberately a string, not an enum: leads.source_type had to be
            // widened from an enum once already, and this vocabulary will grow.
            $table->string('opportunity_type', 40)->default('OTHER');
            $table->string('link_type', 20)->nullable();          // LIKELY_FOLLOWED | LIKELY_NOFOLLOW | UNKNOWN
            $table->string('status', 20)->default('DISCOVERED');

            // ── Scoring (brief §7) ──────────────────────────────────────────
            $table->unsignedTinyInteger('quality_score')->nullable();
            $table->json('score_breakdown')->nullable();
            $table->unsignedTinyInteger('ai_citation_value')->nullable();
            $table->text('reject_reason')->nullable();

            // ── Outreach ────────────────────────────────────────────────────
            $table->string('contact', 190)->nullable();
            $table->string('contact_method', 40)->nullable();
            $table->string('anchor_suggestion', 190)->nullable();
            $table->timestamp('first_contact_at')->nullable();
            $table->timestamp('follow_up_at')->nullable();
            $table->unsignedTinyInteger('follow_up_count')->default(0);
            $table->text('response')->nullable();

            // ── Acquisition + verification (brief §14) ──────────────────────
            // A link is acquired only when a fetch has confirmed it. Nothing
            // sets link_verified_at from a claim.
            $table->boolean('link_acquired')->default(false);
            $table->string('link_url', 500)->nullable();
            $table->string('observed_anchor', 190)->nullable();
            $table->string('observed_rel', 60)->nullable();
            $table->timestamp('link_verified_at')->nullable();
            $table->timestamp('link_lost_at')->nullable();
            $table->unsignedSmallInteger('verify_failures')->default(0);

            $table->text('notes')->nullable();
            $table->timestamp('last_checked_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'quality_score']);
            $table->index('domain');
            $table->index('link_acquired');
            $table->index('last_checked_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('link_opportunities');
    }
};
