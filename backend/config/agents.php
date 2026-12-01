<?php

/*
|--------------------------------------------------------------------------
| Agent organisation
|--------------------------------------------------------------------------
|
| Departments, autonomy and event routing for the existing fleet.
|
| Every agent named here already exists in app/Agents. Nothing in this file
| invents a new agent: the org chart is a description of who is already doing
| the work, not an aspiration. Adding a manager or a specialist that has no
| implementation would make the registry lie, and the registry is what the
| health monitor and the dashboards read.
|
*/

return [

    /*
    | Autonomy levels
    |   A - may act alone (analysis, monitoring, internal data work)
    |   B - prepares work, a human approves (outbound messages, publishing)
    |   C - must stop and escalate (security, legal, money, destructive acts)
    */

    'departments' => [
        'seo' => [
            'label'   => 'SEO',
            'manager' => 'seo_manager',
            'agents'  => ['seo_manager', 'technical_seo', 'on_page_seo_fix', 'seo_content_gap', 'image_seo',
                          'search_console', 'backlink_prospector'],
        ],
        'content' => [
            'label'   => 'Content',
            'manager' => 'content_manager',
            // ad_copy_generator sits here rather than in a paid-media department
            // of its own: it writes copy, content_manager already oversees copy,
            // and there is no paid media running to justify a department for one
            // disabled agent. It was previously in NO department at all, which
            // made the org chart disagree with the registry the health monitor
            // reads. It stays disabled until there are live campaigns.
            'agents'  => ['content_manager', 'blog_quality', 'content_scheduler', 'newsletter_composer',
                          'knowledge_base', 'ad_copy_generator'],
        ],
        'social' => [
            'label'   => 'Social Media',
            'manager' => 'smm_manager',
            'agents'  => ['smm_manager', 'social_scheduler', 'social_auto_publish'],
        ],
        'sales' => [
            'label'   => 'Sales',
            'manager' => null,
            'agents'  => ['lead_qualifier', 'lead_scoring_refresh', 'proposal_generator',
                          'lead_nurture', 'follow_up_sequencer', 'stale_lead_reactivation', 'whatsapp_ai'],
        ],
        'customer_success' => [
            'label'   => 'Customer Success',
            'manager' => null,
            'agents'  => ['onboarding', 'client_health', 'client_report', 'renewal_intelligence',
                          'support_classifier', 'subscriber_reengagement'],
        ],
        'finance' => [
            'label'   => 'Finance',
            'manager' => null,
            'agents'  => ['invoice_collection', 'invoice_intel'],
        ],
        'analytics' => [
            'label'   => 'Analytics',
            'manager' => 'analytics_manager',
            'agents'  => ['analytics_manager', 'weekly_analytics', 'anomaly_detector', 'competitor_intel'],
        ],
        'operations' => [
            'label'   => 'Operations',
            'manager' => 'operations_manager',
            'agents'  => ['operations_manager'],
        ],
        'development' => [
            'label'   => 'Development',
            'manager' => 'development_manager',
            'agents'  => ['development_manager'],
        ],
        'qa' => [
            'label'   => 'QA',
            'manager' => 'qa_manager',
            'agents'  => ['qa_manager'],
        ],
        'cro' => [
            'label'   => 'Conversion Rate Optimisation',
            'manager' => null,
            'agents'  => ['conversion_funnel'],
        ],
        'security' => [
            'label'   => 'Security',
            'manager' => null,
            'agents'  => ['security_audit'],
        ],
        'devops' => [
            'label'   => 'DevOps',
            'manager' => null,
            'agents'  => ['devops_monitor', 'integration_health', 'email_accounts'],
        ],
    ],

    /*
    | Least privilege. An agent may only use what is listed here; anything not
    | granted is denied. Keys are agent_key, values are permission slugs.
    |
    | Deliberately coarse — these map to real capabilities the agents already
    | use, not to a speculative taxonomy.
    */
    'permissions' => [
        'technical_seo'           => ['http.read', 'db.read', 'alerts.write'],
        'on_page_seo_fix'         => ['db.read', 'db.write.content', 'ai.generate'],
        'seo_content_gap'         => ['db.read', 'http.read', 'ai.generate', 'mail.admin', 'db.write.content'],
        'image_seo'               => ['db.read', 'db.write.content', 'ai.generate'],
        'blog_quality'            => ['db.read', 'ai.generate'],
        'content_scheduler'       => ['db.read', 'db.write.content'],
        'newsletter_composer'     => ['db.read', 'ai.generate', 'mail.admin'],
        'knowledge_base'          => ['db.read', 'db.write.content'],
        'lead_qualifier'          => ['db.read', 'db.write.leads', 'ai.generate'],
        'lead_scoring_refresh'    => ['db.read', 'db.write.leads'],
        'proposal_generator'      => ['db.read', 'db.write.leads', 'ai.generate'],
        'lead_nurture'            => ['db.read', 'ai.generate', 'mail.outbound'],
        'follow_up_sequencer'     => ['db.read', 'ai.generate', 'mail.outbound'],
        'stale_lead_reactivation' => ['db.read', 'ai.generate', 'mail.outbound'],
        'whatsapp_ai'             => ['db.read', 'ai.generate', 'whatsapp.outbound'],
        'invoice_collection'      => ['db.read', 'mail.outbound'],
        'invoice_intel'           => ['db.read', 'mail.admin'],
        'weekly_analytics'        => ['db.read', 'mail.admin'],
        'anomaly_detector'        => ['db.read', 'mail.admin'],
        'competitor_intel'        => ['http.read', 'db.read', 'ai.generate'],
        'client_health'           => ['db.read', 'mail.admin'],
        'client_report'           => ['db.read', 'ai.generate', 'mail.outbound'],
        'onboarding'              => ['db.read', 'mail.outbound'],
        'renewal_intelligence'    => ['db.read', 'mail.admin'],
        'support_classifier'      => ['db.read', 'db.write.leads', 'ai.generate'],
        'subscriber_reengagement' => ['db.read', 'mail.outbound'],
        'social_scheduler'        => ['db.read', 'db.write.content'],
        'social_auto_publish'     => ['db.read', 'social.publish'],
        // Emails the generated copy pack (Mail::html in the agent), so it needs
        // mail.admin. The grant was missing while the send was already in the
        // code — the permission list described less than the agent actually did.
        'ad_copy_generator'       => ['db.read', 'ai.generate', 'mail.admin'],
        // The COO reassigns and escalates work; it never sends anything
        // outward and never generates content, so it needs neither.
        'operations_manager'      => ['db.read', 'db.write.tasks', 'agents.pause'],
        // Managers observe their department and escalate. None is granted a
        // write beyond the task queue, or any outbound channel.
        'seo_manager'             => ['db.read', 'http.read', 'alerts.write'],
        'content_manager'         => ['db.read'],
        'smm_manager'             => ['db.read'],
        'analytics_manager'       => ['db.read'],
        'conversion_funnel'       => ['db.read'],
        // Both verify from OUTSIDE the application and report. Neither is
        // granted a write: section 24 forbids an agent deploying production code.
        'development_manager'     => ['db.read', 'http.read', 'alerts.write'],
        'qa_manager'              => ['db.read', 'http.read', 'alerts.write'],
        // Both inspect and report. Neither is granted any write: an agent
        // that can silently change production security settings or restart
        // services is a bigger risk than what it would find.
        'security_audit'          => ['http.read', 'db.read', 'alerts.write', 'fs.tighten_secret_modes'],
        // Reads Search Console and writes only its own baseline memory.
        'search_console'          => ['http.read', 'db.read', 'alerts.write'],
        // Fetches public pages to qualify and verify links, and writes only its
        // own pipeline table. No outbound channel: outreach is prepared for a
        // human to send, never sent by the agent (brief SS24).
        'backlink_prospector'     => ['http.read', 'db.read', 'db.write.content', 'alerts.write'],
        'devops_monitor'          => ['http.read', 'db.read', 'alerts.write'],
        // Reports which integrations are reachable. Reads config presence
        // and recorded outcomes; never a credential value.
        'integration_health'      => ['db.read', 'http.read', 'alerts.write'],
        // Email operations are exposed through the admin-authenticated outbox:
        // drafts can be created/edited, sends require human review, and delete
        // is a reversible discard. No raw mailbox credentials are exposed.
        'email_accounts'          => ['db.read', 'alerts.write', 'mail.draft', 'mail.edit', 'mail.send', 'mail.delete'],
    ],

    /*
    | Autonomy per agent. Anything that sends a message to a person, publishes
    | publicly, or spends money is B or C — never A.
    */
    'autonomy' => [
        // Outbound email remains human-gated: the agent prepares the action,
        // while the owner reviews, edits, sends, or discards it in the panel.
        'email_accounts'          => 'B',
        'lead_nurture'            => 'B',
        'follow_up_sequencer'     => 'B',
        'stale_lead_reactivation' => 'B',
        'whatsapp_ai'             => 'B',
        'invoice_collection'      => 'B',
        'client_report'           => 'B',
        'subscriber_reengagement' => 'B',
        'social_auto_publish'     => 'B',
        'onboarding'              => 'B',
        // Added 2026-09-14. All three write to clients or leads and were level
        // A, so nothing held their mail: client_health emails an AI-written
        // "re-engagement" message to any client it scores at-risk
        // (auto_reengage defaults on), renewal_intelligence emails clients
        // ahead of renewal, and proposal_generator mails a proposal the moment
        // its auto_send is switched on. Each was dormant only because there
        // are no invoices or qualified leads yet.
        'client_health'           => 'B',
        'renewal_intelligence'    => 'B',
        'proposal_generator'      => 'B',
    ],

    /*
    | Event routes: what happens when something occurs.
    |
    | Only events this business can actually raise today are listed. A route to
    | an agent that cannot act would produce tasks nothing ever picks up, which
    | reads as a working workflow while doing nothing.
    */
    'event_routes' => [

        'NEW_LEAD' => [
            ['department' => 'sales', 'agent' => 'lead_qualifier', 'priority' => 2,
             'objective'  => 'Qualify and score the new lead'],
        ],

        'SEO_ISSUE_FOUND' => [
            ['department' => 'seo', 'agent' => 'on_page_seo_fix', 'priority' => 4,
             'objective'  => 'Diagnose and fix the reported on-page SEO issue'],
        ],

        'RANKING_DROP' => [
            ['department' => 'seo', 'agent' => 'technical_seo', 'priority' => 2,
             'objective'  => 'Investigate the ranking drop for technical causes'],
            ['department' => 'seo', 'agent' => 'seo_content_gap', 'priority' => 3,
             'objective'  => 'Check whether content decay explains the ranking drop'],
        ],

        'TRAFFIC_DROP' => [
            ['department' => 'analytics', 'agent' => 'anomaly_detector', 'priority' => 2,
             'objective'  => 'Confirm the traffic drop and identify affected pages'],
        ],

        // No agent may touch production infrastructure, so this stops at a human.
        'PAGE_DOWN' => [
            ['department' => 'operations', 'agent' => null, 'priority' => 1, 'risk' => 'high',
             'approval'   => true, 'objective' => 'ESCALATE: site or page is unreachable'],
        ],

        // An integration that stopped answering needs a person: reconnecting
        // OAuth or replacing a key is not something any agent may do. Routing
        // this to a fixer agent instead was observed absorbing a critical
        // "Search Console is blind" finding into a COMPLETED task, after which
        // the daily report cheerfully said there was nothing to attend to.
        'INTEGRATION_DOWN' => [
            ['department' => 'operations', 'agent' => null, 'priority' => 1, 'risk' => 'high',
             'approval'   => true, 'objective' => 'ESCALATE: an external integration stopped returning data'],
        ],

        'AGENT_FAILING' => [
            ['department' => 'operations', 'agent' => null, 'priority' => 2, 'risk' => 'medium',
             'approval'   => true, 'objective' => 'ESCALATE: an agent is failing repeatedly'],
        ],

        'DEPLOYMENT_FAILED' => [
            ['department' => 'operations', 'agent' => null, 'priority' => 1, 'risk' => 'high',
             'approval'   => true, 'objective' => 'ESCALATE: published content is not reaching the live site'],
        ],

        'SECURITY_ALERT' => [
            ['department' => 'operations', 'agent' => null, 'priority' => 1, 'risk' => 'high',
             'approval'   => true, 'objective' => 'ESCALATE: security alert requires a human'],
        ],

        'BUDGET_EXCEEDED' => [
            ['department' => 'operations', 'agent' => null, 'priority' => 1, 'risk' => 'high',
             'approval'   => true, 'objective' => 'ESCALATE: AI spend hit its ceiling; agents are being refused'],
        ],

        'CLIENT_COMPLAINT' => [
            ['department' => 'customer_success', 'agent' => null, 'priority' => 1, 'risk' => 'high',
             'approval'   => true, 'objective' => 'ESCALATE: client complaint needs a human reply'],
        ],

        // 'coalesce' routes wake an agent's sweep, which covers every event
        // at once, so repeats fold into one queued task. Routes without it get
        // a task per distinct payload (see EventBus::dispatchPending).
        'BLOG_PUBLISHED' => [
            ['department' => 'seo', 'agent' => 'on_page_seo_fix', 'priority' => 3,
             'objective'  => 'Check and fix on-page SEO on the newly published post'],
            // Auto-published posts skip the review gate entirely, so score them
            // on the way out. Heuristic scoring - no AI call.
            ['department' => 'content', 'agent' => 'blog_quality', 'priority' => 5,
             'objective'  => 'Score the quality of the newly published post'],
            ['department' => 'seo', 'agent' => 'image_seo', 'priority' => 4, 'coalesce' => true,
             'objective'  => 'Write alt text for newly published images'],
            ['department' => 'social', 'agent' => 'social_auto_publish', 'priority' => 4, 'coalesce' => true,
             'objective'  => 'Draft social copy for newly published posts'],
            ['department' => 'social', 'agent' => 'social_scheduler', 'priority' => 5, 'coalesce' => true,
             'objective'  => 'Schedule social posts for new drafts'],
        ],

        'LEAD_QUALIFIED' => [
            ['department' => 'sales', 'agent' => 'proposal_generator', 'priority' => 2, 'coalesce' => true,
             'objective'  => 'Draft proposals for newly qualified leads'],
        ],

        'INVOICE_PAID' => [
            ['department' => 'customer_success', 'agent' => 'onboarding', 'priority' => 2, 'coalesce' => true,
             'objective'  => 'Start onboarding for newly paid clients'],
        ],

        'KEYWORD_POOL_LOW' => [
            ['department' => 'seo', 'agent' => 'seo_content_gap', 'priority' => 2, 'coalesce' => true,
             'objective'  => 'Refill the keyword pool with distinct, real search queries'],
        ],

        'CONTENT_READY' => [
            ['department' => 'content', 'agent' => 'blog_quality', 'priority' => 4,
             'objective'  => 'QA the drafted content before it is published'],
        ],
    ],
];
