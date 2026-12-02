<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Durable agent memory, scoped so it cannot leak across clients.
 *
 * Scopes: company (strategy, positioning), client (preferences, brand voice),
 * project, agent (operational knowledge - what worked, what failed) and task.
 *
 * A client-scoped row without a client_id would be meaningless and dangerous,
 * so client_id is part of the uniqueness key and every read filters on it.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_memory', function (Blueprint $table) {
            $table->id();
            $table->string('scope', 20)->index();           // company|client|project|agent|task
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->string('owner_key', 80)->nullable();    // agent_key / project_id / task_uid

            $table->string('key', 120);
            $table->json('value');
            $table->text('summary')->nullable();            // human-readable, for reports

            // Short-term memory should expire; long-term memory should not.
            $table->timestamp('expires_at')->nullable()->index();

            $table->timestamps();

            $table->unique(['scope', 'client_id', 'owner_key', 'key'], 'agent_memory_unique_slot');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_memory');
    }
};
