<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The company event bus.
 *
 * Cron alone cannot express "a ranking dropped, go investigate". Events are
 * durable rows rather than in-process signals because this runs on shared
 * hosting with no Redis and no long-lived worker: a cron tick picks up
 * unprocessed events and dispatches them. That is slower than a real bus, but
 * it survives the process dying, which an in-memory bus here would not.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_events', function (Blueprint $table) {
            $table->id();
            $table->string('name', 60)->index();            // RANKING_DROP, NEW_LEAD, ...
            $table->string('source', 60)->nullable();       // agent_key or system component

            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->json('payload')->nullable();
            $table->string('severity', 12)->default('info'); // info|warning|critical

            // Processed events are kept for audit; the dispatcher reads only
            // the unprocessed ones.
            $table->timestamp('processed_at')->nullable();
            $table->string('handled_by', 60)->nullable();
            $table->text('handler_result')->nullable();

            // Stops one poisonous event being retried forever.
            $table->unsignedTinyInteger('attempts')->default(0);

            $table->timestamp('created_at')->useCurrent()->index();

            $table->index(['processed_at', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_events');
    }
};
