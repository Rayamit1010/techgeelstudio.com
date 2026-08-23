<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Persist the AI's judgement of a lead as data, not prose.
 *
 * LeadQualifierAgent used to infer a score bonus by substring-matching its own
 * summary text. Measured on 2026-08-23 that produced a bonus of 0 for a real
 * lead ("urgency" does not contain "urgent"), and awarded +12 for the phrase
 * "not urgent" because the negation was invisible to str_contains.
 *
 * Worse, the bonus never survived: LeadScoringService::rescoreAll() recomputes
 * from contact fields alone and overwrote it on the next run, so the AI's
 * assessment had no lasting effect on any lead's score.
 *
 * Storing the judgement lets both scoring paths agree on it.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            // 'high' | 'medium' | 'low', or null when never assessed.
            $table->string('ai_potential', 10)->nullable()->after('priority');
            $table->string('ai_urgency', 10)->nullable()->after('ai_potential');
            $table->timestamp('ai_assessed_at')->nullable()->after('ai_urgency');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['ai_potential', 'ai_urgency', 'ai_assessed_at']);
        });
    }
};
