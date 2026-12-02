<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('agent_outbox', function (Blueprint $table) {
            $table->foreignId('mail_account_id')->nullable()->after('agent_key')->constrained('mail_accounts')->nullOnDelete();
            $table->string('source_folder', 200)->nullable()->after('mail_account_id');
            $table->unsignedBigInteger('source_uid')->nullable()->after('source_folder');
            $table->json('triage')->nullable()->after('source_uid');
            $table->unsignedTinyInteger('confidence')->nullable()->after('triage');
            $table->string('learning_state', 20)->nullable()->after('confidence');
            $table->index(['mail_account_id', 'source_folder', 'source_uid']);
        });
    }

    public function down(): void
    {
        Schema::table('agent_outbox', function (Blueprint $table) {
            $table->dropIndex(['mail_account_id', 'source_folder', 'source_uid']);
            $table->dropConstrainedForeignId('mail_account_id');
            $table->dropColumn(['source_folder', 'source_uid', 'triage', 'confidence', 'learning_state']);
        });
    }
};
