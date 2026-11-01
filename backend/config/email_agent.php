<?php

return [
    // AI drafting is opt-in. Triage and deterministic safe drafts work without
    // a provider, while production can enable AI after provider QA.
    'ai_drafting' => (bool) env('EMAIL_AGENT_AI_DRAFTING', false),
    'max_source_chars' => 12000,
    'skip_senders' => ['no-reply', 'noreply', 'mailer-daemon', 'postmaster'],
    'facts_file' => base_path('../docs/EMAIL_REPLY_AGENT_BUSINESS_FACTS.md'),
];
