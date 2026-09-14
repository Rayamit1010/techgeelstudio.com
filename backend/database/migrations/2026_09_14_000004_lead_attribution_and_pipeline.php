<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Lead attribution, qualification fields, and a sales pipeline that reaches
 * revenue.
 *
 * Before this, a lead stored the page and the form it came from, and its
 * status could only be new / contacted / qualified / converted / lost - so
 * "which channel produced meetings, proposals and revenue" had no answer.
 */
return new class extends Migration
{
    private const STRING_COLUMNS = [
        'website' => 500, 'goal' => 100,
        'utm_source' => 255, 'utm_medium' => 255, 'utm_campaign' => 255, 'utm_term' => 255, 'utm_content' => 255,
        'gclid' => 255, 'fbclid' => 255,
        'referrer' => 500, 'landing_page' => 500, 'first_landing_page' => 500,
        'channel' => 40,
    ];

    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            foreach (self::STRING_COLUMNS as $column => $length) {
                if (! Schema::hasColumn('leads', $column)) {
                    $table->string($column, $length)->nullable();
                }
            }
            if (! Schema::hasColumn('leads', 'deal_value')) {
                $table->decimal('deal_value', 12, 2)->nullable();
            }
            if (! Schema::hasColumn('leads', 'won_at')) {
                $table->timestamp('won_at')->nullable();
            }
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->index('channel');
        });

        // The enum could not hold the new stages. A string validated in the
        // controller (Lead::STATUSES) is what source_type already uses.
        Schema::table('leads', function (Blueprint $table) {
            $table->string('status', 30)->default('new')->change();
        });

        DB::table('leads')->where('status', 'converted')->update(['status' => 'won']);

        $row = DB::table('agent_runs')->where('agent_key', 'follow_up_sequencer')->first();
        $config = $row ? (json_decode((string) $row->config, true) ?: []) : [];
        if (($config['pause_statuses'] ?? null) === 'converted,lost') {
            $config['pause_statuses'] = 'won,lost';
            DB::table('agent_runs')->where('agent_key', 'follow_up_sequencer')->update(['config' => json_encode($config)]);
        }
    }

    public function down(): void
    {
        DB::table('leads')->whereIn('status', ['meeting_booked', 'proposal_sent', 'negotiation'])->update(['status' => 'qualified']);
        DB::table('leads')->where('status', 'won')->update(['status' => 'converted']);

        Schema::table('leads', function (Blueprint $table) {
            $table->dropIndex(['channel']);
            $table->dropColumn(array_merge(array_keys(self::STRING_COLUMNS), ['deal_value', 'won_at']));
        });
    }
};
