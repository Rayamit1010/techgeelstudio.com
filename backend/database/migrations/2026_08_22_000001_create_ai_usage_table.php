<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Every AI call the estate makes, with what it cost.
 *
 * Built after a real incident: on 2026-08-22 the image_seo agent failed 19 of
 * 20 blogs because Gemini's free tier was exhausted and the Claude fallback had
 * no credit. Nobody knew, because nothing anywhere recorded a single token.
 * Spend was invisible until an agent stopped working.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_usage', function (Blueprint $table) {
            $table->id();

            // Null when the call came from outside an agent (chatbot, an
            // ad-hoc command), which is itself worth being able to see.
            $table->string('agent_key', 60)->nullable()->index();

            $table->string('provider', 20)->index();
            $table->string('model', 80);

            $table->unsignedInteger('prompt_tokens')->default(0);
            $table->unsignedInteger('completion_tokens')->default(0);
            $table->unsignedInteger('total_tokens')->default(0);

            // 6dp because a single Haiku call rounds to zero at 2dp, and the
            // whole point is to see spend accumulate before it becomes a bill.
            $table->decimal('estimated_cost_usd', 12, 6)->default(0);

            // False when we have no published price for the model. Lets the
            // reports say "and N calls we could not price" instead of quietly
            // understating the total.
            $table->boolean('cost_known')->default(false);

            $table->unsignedInteger('latency_ms')->default(0);
            $table->boolean('success')->default(true);
            $table->string('error', 255)->nullable();

            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_usage');
    }
};
