<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('chatbot_conversations', function (Blueprint $table) {
            $table->index('last_message_at', 'chatbot_conversations_last_message_at_idx');
            $table->index(['lead_captured', 'last_message_at'], 'chatbot_conversations_lead_captured_last_message_at_idx');
        });
    }

    public function down(): void
    {
        Schema::table('chatbot_conversations', function (Blueprint $table) {
            $table->dropIndex('chatbot_conversations_last_message_at_idx');
            $table->dropIndex('chatbot_conversations_lead_captured_last_message_at_idx');
        });
    }
};
