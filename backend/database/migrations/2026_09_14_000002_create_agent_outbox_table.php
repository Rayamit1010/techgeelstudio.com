<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Emails an agent wrote for a customer, held for a person to approve.
 *
 * Level-B agents ("prepares work, a human approves") had their outbound mail
 * cancelled at the mail layer and written to laravel.log - and nowhere else.
 * There was nothing to approve: the draft was gone, and the agent had usually
 * already marked the lead as contacted, so it would never be written again.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_outbox', function (Blueprint $table) {
            $table->id();
            $table->string('agent_key', 60)->index();
            $table->json('to');
            $table->json('cc')->nullable();
            $table->string('from_address')->nullable();
            $table->string('from_name')->nullable();
            $table->string('subject', 500);
            $table->longText('html_body')->nullable();
            $table->longText('text_body')->nullable();
            $table->boolean('has_attachments')->default(false);

            // Identical drafts from repeated runs fold into one row.
            $table->string('fingerprint', 64)->index();
            $table->unsignedInteger('attempts')->default(1);

            $table->string('status', 12)->default('pending')->index();   // pending | sent | discarded
            $table->string('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->string('send_error', 500)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_outbox');
    }
};
