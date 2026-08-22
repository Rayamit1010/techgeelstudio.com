<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The task engine - the unit of work agents hand to each other.
 *
 * Deliberately separate from the existing `tasks` table, which holds human
 * client work (title, assignee, client_name, due_date) and is surfaced in the
 * dashboard. Overloading it would mean every human task list filling with
 * machine chatter, and every agent query filtering it back out again.
 *
 * Statuses form a state machine: PENDING -> QUEUED -> RUNNING -> COMPLETED,
 * plus WAITING (blocked on a dependency), APPROVAL_REQUIRED (Level B work),
 * RETRYING, ESCALATED (Level C, a human must look) and FAILED / CANCELLED.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_tasks', function (Blueprint $table) {
            $table->id();
            $table->uuid('task_uid')->unique();            // stable across retries

            $table->string('department', 40)->index();
            $table->string('manager_key', 60)->nullable();
            $table->string('assigned_agent', 60)->nullable()->index();

            // Client isolation: every task carries its tenant, so a query can
            // never accidentally span two clients.
            $table->foreignId('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->string('project_id', 60)->nullable();

            $table->string('objective', 300);
            $table->json('context')->nullable();
            $table->json('inputs')->nullable();
            $table->json('output')->nullable();

            $table->unsignedTinyInteger('priority')->default(5);   // 1 = highest
            $table->string('status', 24)->default('PENDING')->index();
            $table->string('risk', 12)->default('low');            // low|medium|high
            $table->boolean('approval_required')->default(false);
            $table->timestamp('approved_at')->nullable();
            $table->string('approved_by', 120)->nullable();

            $table->json('dependencies')->nullable();              // task_uids that must finish first
            $table->timestamp('deadline')->nullable();

            $table->unsignedTinyInteger('retry_count')->default(0);
            $table->unsignedTinyInteger('max_retries')->default(3);
            $table->text('error')->nullable();

            // Evidence and confidence exist so a manager can judge an output
            // instead of taking "done" on trust.
            $table->json('evidence')->nullable();
            $table->unsignedTinyInteger('confidence')->nullable();  // 0-100

            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'priority']);
            $table->index(['client_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_tasks');
    }
};
