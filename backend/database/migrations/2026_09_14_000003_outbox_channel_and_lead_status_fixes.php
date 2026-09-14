<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * WhatsApp drafts in the approval outbox, and a follow-up stop list that names
 * statuses leads actually have.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('agent_outbox', 'channel')) {
            Schema::table('agent_outbox', function (Blueprint $table) {
                $table->string('channel', 12)->default('email')->after('agent_key');
            });
        }

        // Only the old default is replaced; a hand-set list is left alone.
        $row = DB::table('agent_runs')->where('agent_key', 'follow_up_sequencer')->first();
        $config = $row ? (json_decode((string) $row->config, true) ?: []) : [];

        if (($config['pause_statuses'] ?? null) === 'won,lost,spam') {
            $config['pause_statuses'] = 'converted,lost';
            DB::table('agent_runs')->where('agent_key', 'follow_up_sequencer')->update(['config' => json_encode($config)]);
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('agent_outbox', 'channel')) {
            Schema::table('agent_outbox', fn (Blueprint $table) => $table->dropColumn('channel'));
        }
    }
};
