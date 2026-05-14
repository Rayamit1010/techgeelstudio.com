<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agent_runs', function (Blueprint $table) {
            $table->id();
            $table->string('agent_key', 60)->index();        // e.g. 'lead_nurture'
            $table->string('name', 120);                      // human-readable
            $table->string('description', 500)->nullable();
            $table->string('category', 40)->default('automation'); // 'leads','content','finance','analytics'
            $table->string('schedule', 20)->default('daily'); // 'every_5min','hourly','daily','weekly'
            $table->boolean('enabled')->default(true);
            $table->json('config')->nullable();               // agent-specific tuning params
            $table->timestamp('last_run_at')->nullable();
            $table->string('last_status', 20)->nullable();    // 'success','failed','running','skipped'
            $table->text('last_summary')->nullable();         // one-line summary of last run
            $table->unsignedInteger('run_count')->default(0);
            $table->unsignedInteger('success_count')->default(0);
            $table->unsignedInteger('fail_count')->default(0);
            $table->timestamps();

            $table->unique('agent_key');
        });

        // Seed all 8 agents
        DB::table('agent_runs')->insert([
            [
                'agent_key'   => 'lead_nurture',
                'name'        => 'Lead Nurture Agent',
                'description' => 'Sends personalised AI follow-up emails to new leads within 2–12 hours of submission.',
                'category'    => 'leads',
                'schedule'    => 'every_30min',
                'enabled'     => true,
                'config'      => json_encode(['delay_hours_min' => 2, 'delay_hours_max' => 12, 'max_per_run' => 20]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'stale_lead_reactivation',
                'name'        => 'Stale Lead Reactivation Agent',
                'description' => 'Detects leads that have been silent for 7+ days and sends an AI-crafted re-engagement email.',
                'category'    => 'leads',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => json_encode(['stale_days' => 7, 'max_per_run' => 15]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'invoice_collection',
                'name'        => 'Invoice Collection Agent',
                'description' => 'Sends polite overdue reminders via email (day 1–3) and WhatsApp escalation (day 4+).',
                'category'    => 'finance',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => json_encode(['whatsapp_escalate_after_days' => 4, 'max_per_run' => 10]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'content_scheduler',
                'name'        => 'Content Scheduler Agent',
                'description' => 'Publishes blogs whose scheduled_at time has arrived and queues social posts for newly published content.',
                'category'    => 'content',
                'schedule'    => 'every_5min',
                'enabled'     => true,
                'config'      => json_encode(['auto_social' => true]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'social_auto_publish',
                'name'        => 'Social Auto-Publish Agent',
                'description' => 'Auto-generates platform-specific social posts for every blog published in the last 24 hours.',
                'category'    => 'content',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => json_encode(['platforms' => ['instagram','facebook','linkedin','twitter'], 'variations' => 2]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'lead_scoring_refresh',
                'name'        => 'Lead Scoring Refresh Agent',
                'description' => 'Rescores all active leads and alerts admin via email when a lead crosses the hot threshold (70+).',
                'category'    => 'leads',
                'schedule'    => 'hourly',
                'enabled'     => true,
                'config'      => json_encode(['hot_threshold' => 70, 'notify_admin' => true]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'weekly_analytics',
                'name'        => 'Weekly Analytics Report Agent',
                'description' => 'Emails an AI-written executive performance summary every Monday with leads, revenue, content, and SEO metrics.',
                'category'    => 'analytics',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => json_encode(['send_day' => 'Monday', 'send_hour' => 9]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
            [
                'agent_key'   => 'seo_content_gap',
                'name'        => 'SEO Content Gap Agent',
                'description' => 'Audits published content for thin pages, missing meta, schema gaps, and ranking drops — emails a prioritised fix list.',
                'category'    => 'analytics',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => json_encode(['min_word_count' => 800, 'ranking_drop_threshold' => 5]),
                'created_at'  => now(), 'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_runs');
    }
};
