<?php

namespace Database\Seeders;

use App\Models\AgentRun;
use Illuminate\Database\Seeder;

/**
 * AgentSeeder
 *
 * Seeds all 18 + 8 original agents into the agent_runs table.
 * Safe to run multiple times (uses updateOrCreate).
 *
 * Run with: php artisan db:seed --class=AgentSeeder
 */
class AgentSeeder extends Seeder
{
    public function run(): void
    {
        $agents = [
            // ── Email Accounts Agent ────────────────────────────────────────
            [
                'agent_key'   => 'email_accounts',
                'name'        => 'Email Accounts Agent',
                'description' => 'Inventories configured email identities and manages admin-reviewed drafts, edits, sends, and discards without exposing mailbox credentials or inbox contents.',
                'category'    => 'devops',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => [],
            ],
            // ── Original Agents ───────────────────────────────────────────────
            [
                'agent_key'   => 'content_scheduler',
                'name'        => 'Content Scheduler',
                'description' => 'Schedules and auto-publishes blog content based on the SEO calendar.',
                'category'    => 'content',
                'schedule'    => 'hourly',
                'enabled'     => true,
                'config'      => ['max_per_run' => 3],
            ],
            [
                'agent_key'   => 'lead_nurture',
                'name'        => 'Lead Nurture',
                'description' => 'Sends personalised nurture emails to new leads after 2–12 hours of inactivity.',
                'category'    => 'sales',
                'schedule'    => 'hourly',
                'enabled'     => true,
                'config'      => ['delay_hours_min' => 2, 'delay_hours_max' => 12, 'max_per_run' => 20],
            ],
            [
                'agent_key'   => 'lead_scoring_refresh',
                'name'        => 'Lead Scoring Refresh',
                'description' => 'Re-scores all leads nightly to reflect updated pipeline data.',
                'category'    => 'sales',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => [],
            ],
            [
                'agent_key'   => 'stale_lead_reactivation',
                'name'        => 'Stale Lead Reactivation',
                'description' => 'Re-engages leads that have gone silent for 21+ days.',
                'category'    => 'sales',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => ['stale_days' => 21, 'max_per_run' => 15],
            ],
            [
                'agent_key'   => 'invoice_collection',
                'name'        => 'Invoice Collection',
                'description' => 'Sends automated payment reminders for overdue invoices via email and WhatsApp.',
                'category'    => 'finance',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => [],
            ],
            [
                'agent_key'   => 'social_auto_publish',
                'name'        => 'Social Auto Publisher',
                'description' => 'Auto-publishes approved social media drafts at optimal times.',
                'category'    => 'marketing',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => [],
            ],
            [
                'agent_key'   => 'weekly_analytics',
                'name'        => 'Weekly Analytics Report',
                'description' => 'Compiles and emails a full weekly KPI report with AI executive summary.',
                'category'    => 'operations',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => ['report_email' => null],
            ],
            [
                'agent_key'   => 'seo_content_gap',
                'name'        => 'SEO Content Gap Finder',
                'description' => 'Identifies keyword and content gaps vs competitors and suggests new articles.',
                'category'    => 'seo',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => [],
            ],

            // ── AGENT-01: Intelligent Lead Qualifier ──────────────────────────
            [
                'agent_key'   => 'lead_qualifier',
                'name'        => 'Lead Qualifier AI',
                'description' => 'Deep-qualifies every new lead with AI reasoning — enriches score, adds qualification summary, and identifies priority prospects.',
                'category'    => 'sales',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => ['delay_min' => 1, 'max_per_run' => 15],
            ],

            // ── AGENT-02: Instant Proposal Generator ──────────────────────────
            [
                'agent_key'   => 'proposal_generator',
                'name'        => 'Proposal Generator',
                'description' => 'Auto-generates personalised proposals for qualified leads. Drafts by default, sends when auto_send = true.',
                'category'    => 'sales',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['auto_send' => false, 'max_per_run' => 5],
            ],

            // ── AGENT-03: Follow-Up Sequencer ─────────────────────────────────
            [
                'agent_key'   => 'follow_up_sequencer',
                'name'        => 'Follow-Up Sequencer',
                'description' => 'Runs D+1/D+3/D+7/D+14/D+30 personalised follow-up sequences for all active leads via email and WhatsApp.',
                'category'    => 'sales',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['use_whatsapp' => true, 'max_per_run' => 30, 'pause_statuses' => 'won,lost'],
            ],

            // ── AGENT-04: WhatsApp AI Responder ───────────────────────────────
            [
                'agent_key'   => 'whatsapp_ai',
                'name'        => 'WhatsApp AI Agent',
                'description' => 'Generates and sends intelligent AI replies to WhatsApp leads. Real-time via webhook; periodic catch-up via schedule.',
                'category'    => 'support',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => ['max_per_run' => 20, 'response_delay_min' => 0],
            ],

            // ── AGENT-05: Monthly Client Report ───────────────────────────────
            [
                'agent_key'   => 'client_report',
                'name'        => 'Monthly Client Report',
                'description' => 'Auto-generates and emails a branded monthly performance report for all active clients on the 1st–5th of each month.',
                'category'    => 'account_management',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['report_email' => null, 'send_to_client' => false, 'max_clients' => 25],
            ],

            // ── AGENT-06: Renewal Intelligence ────────────────────────────────
            [
                'agent_key'   => 'renewal_intelligence',
                'name'        => 'Renewal Intelligence',
                'description' => 'Identifies clients within 45 days of contract expiry, scores renewal risk, sends personalised outreach, and auto-drafts renewal invoices.',
                'category'    => 'finance',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['alert_days_before' => 45, 'auto_draft_invoice' => true, 'use_whatsapp' => true],
            ],

            // ── AGENT-07: Newsletter Composer ─────────────────────────────────
            [
                'agent_key'   => 'newsletter_composer',
                'name'        => 'Newsletter Composer',
                'description' => 'Auto-composes a weekly email newsletter from recently published blogs. Drafts by default; auto-sends when auto_send = true.',
                'category'    => 'marketing',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => ['auto_send' => false, 'blogs_to_feature' => 3, 'newsletter_name' => 'Growth Dispatch'],
            ],

            // ── AGENT-08: Competitor Intelligence ─────────────────────────────
            [
                'agent_key'   => 'competitor_intel',
                'name'        => 'Competitor Intelligence',
                'description' => 'Monitors competitor websites weekly, extracts new content topics, identifies keyword gaps, and emails a strategic opportunity brief.',
                'category'    => 'seo',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => ['competitors' => '', 'max_competitors' => 5, 'report_email' => null],
            ],

            // ── AGENT-09: Social Media Scheduler ──────────────────────────────
            [
                'agent_key'   => 'social_scheduler',
                'name'        => 'Social Media Scheduler',
                'description' => 'Schedules approved social drafts at optimal posting times and auto-generates new drafts for recently published blogs.',
                'category'    => 'marketing',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['platforms' => 'instagram,linkedin,twitter', 'posts_per_run' => 10, 'auto_generate' => true],
            ],

            // ── AGENT-10: Ad Copy Generator ───────────────────────────────────
            [
                'agent_key'   => 'ad_copy_generator',
                'name'        => 'Ad Copy Generator',
                'description' => 'Generates A/B-testable Google Ads and Meta Ads copy variants. Best triggered manually from the dashboard per campaign.',
                'category'    => 'marketing',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => [
                    'landing_page_url'   => 'https://techgeekstudio.com',
                    'campaign_objective' => 'leads',
                    'target_industry'    => 'digital marketing',
                    'google_variants'    => 5,
                    'meta_variants'      => 3,
                    'report_email'       => null,
                ],
            ],

            // ── AGENT-11: Client Health & Churn ───────────────────────────────
            [
                'agent_key'   => 'client_health',
                'name'        => 'Client Health Monitor',
                'description' => 'Scores every active client daily across 6 health dimensions. Alerts team about at-risk clients and auto-sends re-engagement emails.',
                'category'    => 'account_management',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['healthy_threshold' => 70, 'atrisk_threshold' => 40, 'alert_email' => null, 'auto_reengage' => true],
            ],

            // ── AGENT-12: Support Ticket Classifier ───────────────────────────
            [
                'agent_key'   => 'support_classifier',
                'name'        => 'Support Ticket Classifier',
                'description' => 'Classifies chatbot conversations and leads by intent (billing/technical/strategy) and urgency. Immediately alerts on critical queries.',
                'category'    => 'support',
                'schedule'    => 'every_30min',
                'enabled'     => true,
                'config'      => ['alert_critical' => true, 'max_per_run' => 30],
            ],

            // ── AGENT-13: Blog Quality Gate ───────────────────────────────────
            [
                'agent_key'   => 'blog_quality',
                'name'        => 'Blog Quality Gate',
                'description' => 'Pre-publish quality gate for blogs — scores across 8 SEO/quality dimensions, auto-fixes minor issues, and blocks low-quality content.',
                'category'    => 'content',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['pass_threshold' => 60, 'auto_fix' => true, 'max_per_run' => 10],
            ],

            // ── AGENT-14: Image SEO Agent ─────────────────────────────────────
            [
                'agent_key'   => 'image_seo',
                'name'        => 'Image SEO Agent',
                'description' => 'Auto-generates optimized alt text, recommended filenames, and ImageObject schema markup for all blog featured images.',
                'category'    => 'seo',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => ['max_per_run' => 20],
            ],

            // ── AGENT-15: Invoice Intelligence ────────────────────────────────
            [
                'agent_key'   => 'invoice_intel',
                'name'        => 'Invoice Intelligence',
                'description' => 'Daily financial intelligence brief — revenue trends, cash flow forecast, payment velocity, and auto-drafts recurring invoices.',
                'category'    => 'finance',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['forecast_days' => 30, 'auto_draft_recurring' => true, 'recurring_interval' => 30, 'report_email' => null],
            ],

            // ── AGENT-16: Client Onboarding ───────────────────────────────────
            [
                'agent_key'   => 'onboarding',
                'name'        => 'Client Onboarding Agent',
                'description' => 'Runs a 14-day automated onboarding journey for new clients — welcome, what-to-expect, check-ins, milestone, and NPS request.',
                'category'    => 'account_management',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => ['use_whatsapp' => true, 'max_per_run' => 20, 'nps_email' => null],
            ],

            // ── AGENT-17: Internal Knowledge Base ─────────────────────────────
            [
                'agent_key'   => 'knowledge_base',
                'name'        => 'Internal Knowledge Base',
                'description' => 'Weekly rebuild of internal knowledge from blogs, invoices, and leads. Compiles FAQ, pricing intelligence, and service demand data.',
                'category'    => 'operations',
                'schedule'    => 'weekly',
                'enabled'     => true,
                'config'      => [],
            ],

            // ── AGENT-18: Anomaly Detector ────────────────────────────────────
            [
                'agent_key'   => 'anomaly_detector',
                'name'        => 'Anomaly Detector',
                'description' => 'Monitors key business metrics every 6 hours. Alerts team via email and WhatsApp when any metric deviates significantly from its 30-day baseline.',
                'category'    => 'operations',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => ['deviation_threshold' => 30, 'alert_email' => null, 'use_whatsapp' => false, 'whatsapp_number' => null],
            ],

            // ─── SEO Auto-Fix (AGENT-27) ─────────────────────────────────────
            [
                'agent_key'   => 'on_page_seo_fix',
                'name'        => 'On-Page SEO Auto-Fixer',
                'description' => 'Runs every 6 hours. Scans all published blog posts for missing SEO titles, meta descriptions, target keywords, tags, schema markup, and image alt text — then auto-fixes them using AI. All changes logged to seo_fixes table.',
                'category'    => 'seo',
                'schedule'    => 'every_6h',
                'enabled'     => true,
                'config'      => [
                    'max_blogs_per_run' => 20,
                    'fix_title'         => true,
                    'fix_description'   => true,
                    'fix_keyword'       => true,
                    'fix_tags'          => true,
                    'fix_schema'        => true,
                    'fix_alt_text'      => true,
                ],
            ],

            // ─── Technical SEO (AGENT-28) ────────────────────────────────────
            [
                'agent_key'   => 'technical_seo',
                'name'        => 'Technical SEO Monitor',
                'description' => 'Runs daily. Crawls all live URLs on the website and checks for 404 errors, slow pages, missing canonical tags, duplicate titles, missing H1s, and sitemap issues. Creates seo_alerts for every problem found and logs redirect suggestions for 404 pages.',
                'category'    => 'seo',
                'schedule'    => 'daily',
                'enabled'     => true,
                'config'      => [
                    'crawl_blogs'            => true,
                    'crawl_static'           => true,
                    'check_canonical'        => true,
                    'check_og'               => true,
                    'check_duplicate_titles' => true,
                ],
            ],
        ];

        foreach ($agents as $agentData) {
            $config = $agentData['config'];
            unset($agentData['config']);

            AgentRun::updateOrCreate(
                ['agent_key' => $agentData['agent_key']],
                array_merge($agentData, [
                    'config'        => $config,
                    'run_count'     => 0,
                    'success_count' => 0,
                    'fail_count'    => 0,
                ])
            );
        }

        $this->command->info('✅ Seeded ' . count($agents) . ' agents into agent_runs table.');
    }
}
