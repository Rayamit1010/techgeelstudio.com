<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Stop polling for work that now arrives as an event.
 *
 * Sales and content agents woke every 30-60 minutes to find nothing: 15 agents
 * logged "Skipped" ~330 times a day while the site had 0 leads. They are now
 * woken by NEW_LEAD / LEAD_QUALIFIED / BLOG_PUBLISHED / INVOICE_PAID events,
 * so their own schedule only needs to be a safety sweep. Each new interval is
 * shorter than the agent's selection window, so the sweep still cannot miss
 * anything an event failed to deliver.
 *
 * Only rows still on the old default are changed; a schedule someone set by
 * hand is left alone.
 */
return new class extends Migration
{
    /** agent => [old schedule, new schedule, why the new one is still safe] */
    private const SCHEDULES = [
        'lead_nurture'        => ['every_30min', 'hourly',      'nurture window is 2-12h old leads'],
        'lead_qualifier'      => ['every_30min', 'every_6h',    'NEW_LEAD tasks qualify instantly; sweep window is 24h'],
        'proposal_generator'  => ['every_30min', 'daily',       'woken by LEAD_QUALIFIED; sweep window is 30 days'],
        'whatsapp_ai'         => ['every_30min', 'every_6h',    'the webhook replies in real time; sweep window is 24h'],
        'operations_manager'  => ['every_5min',  'every_15min', 'queue health does not change minute to minute'],
        'image_seo'           => ['hourly',      'every_6h',    'woken by BLOG_PUBLISHED; sweep has no time window'],
        'social_auto_publish' => ['every_6h',    'daily',       'woken by BLOG_PUBLISHED; sweep window is 48h'],
        'social_scheduler'    => ['every_6h',    'daily',       'woken by BLOG_PUBLISHED; sweep window is 3 days'],
        'blog_quality'        => ['hourly',      'daily',       'CONTENT_READY is now emitted for every post sent to review'],
    ];

    public function up(): void
    {
        foreach (self::SCHEDULES as $key => [$old, $new]) {
            DB::table('agent_runs')
                ->where('agent_key', $key)
                ->where('schedule', $old)
                ->update(['schedule' => $new, 'updated_at' => now()]);
        }

        // Refilling the keyword pool writes keywords. A row with its own
        // permission list overrides config/agents.php, so grant it there too.
        $row = DB::table('agent_runs')->where('agent_key', 'seo_content_gap')->first();

        if ($row && $row->permissions) {
            $granted = json_decode($row->permissions, true) ?: [];

            if (! in_array('db.write.content', $granted, true)) {
                $granted[] = 'db.write.content';
                DB::table('agent_runs')->where('agent_key', 'seo_content_gap')
                    ->update(['permissions' => json_encode($granted)]);
            }
        }
    }

    public function down(): void
    {
        foreach (self::SCHEDULES as $key => [$old, $new]) {
            DB::table('agent_runs')
                ->where('agent_key', $key)
                ->where('schedule', $new)
                ->update(['schedule' => $old, 'updated_at' => now()]);
        }
    }
};
