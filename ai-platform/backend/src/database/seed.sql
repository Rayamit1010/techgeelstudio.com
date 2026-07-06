-- =============================================================================
-- Seed Data: seed.sql
-- Description: Initial data for the TechGeekStudio AI Platform
-- Run AFTER all 001–010 migrations.
-- Created: 2026-07-06
-- =============================================================================

BEGIN;

-- =============================================================================
-- 1. DEFAULT ROLES
-- =============================================================================
INSERT INTO roles (id, name, display_name, description, is_system) VALUES
    ('00000000-0000-0000-0000-000000000001', 'admin',     'Administrator', 'Full platform access including user management and billing', TRUE),
    ('00000000-0000-0000-0000-000000000002', 'moderator', 'Moderator',     'Can review and moderate user-generated content', TRUE),
    ('00000000-0000-0000-0000-000000000003', 'user',      'User',          'Standard authenticated user — default role on signup', TRUE),
    ('00000000-0000-0000-0000-000000000004', 'api_user',  'API User',      'Service account for programmatic API access only', TRUE)
ON CONFLICT (name) DO NOTHING;

-- =============================================================================
-- 2. DEFAULT PERMISSIONS
-- =============================================================================
INSERT INTO permissions (name, display_name, resource, action, description) VALUES
    -- Users
    ('users:read',          'Read Users',           'users',         'read',   'View user profiles and basic info'),
    ('users:write',         'Write Users',          'users',         'write',  'Create and update user accounts'),
    ('users:delete',        'Delete Users',         'users',         'delete', 'Deactivate or permanently delete user accounts'),
    ('users:admin',         'Administer Users',     'users',         'admin',  'Full user management including role assignment'),
    -- Chats
    ('chats:read',          'Read Chats',           'chats',         'read',   'Read own chat history'),
    ('chats:write',         'Write Chats',          'chats',         'write',  'Create and send messages in chats'),
    ('chats:delete',        'Delete Chats',         'chats',         'delete', 'Delete own chats'),
    ('chats:admin',         'Administer Chats',     'chats',         'admin',  'Access and manage all users chats'),
    -- Images
    ('images:generate',     'Generate Images',      'images',        'write',  'Create AI-generated images'),
    ('images:delete',       'Delete Images',        'images',        'delete', 'Delete own generated images'),
    ('images:admin',        'Administer Images',    'images',        'admin',  'Access and manage all generated images'),
    -- Videos
    ('videos:generate',     'Generate Videos',      'videos',        'write',  'Create AI-generated videos'),
    ('videos:delete',       'Delete Videos',        'videos',        'delete', 'Delete own generated videos'),
    ('videos:admin',        'Administer Videos',    'videos',        'admin',  'Access and manage all generated videos'),
    -- Agents
    ('agents:read',         'Read Agents',          'agents',        'read',   'Browse and view available agents'),
    ('agents:run',          'Run Agents',           'agents',        'write',  'Execute agents'),
    ('agents:create',       'Create Agents',        'agents',        'create', 'Build custom agents'),
    ('agents:admin',        'Administer Agents',    'agents',        'admin',  'Manage all agents including built-ins'),
    -- Billing
    ('billing:read',        'Read Billing',         'billing',       'read',   'View own subscription and invoices'),
    ('billing:write',       'Manage Billing',       'billing',       'write',  'Change subscription plan'),
    ('billing:admin',       'Administer Billing',   'billing',       'admin',  'Full access to all billing data'),
    -- API Keys
    ('api_keys:read',       'Read API Keys',        'api_keys',      'read',   'List own API keys'),
    ('api_keys:write',      'Manage API Keys',      'api_keys',      'write',  'Create and revoke own API keys'),
    ('api_keys:admin',      'Administer API Keys',  'api_keys',      'admin',  'Manage all users API keys'),
    -- Settings
    ('settings:read',       'Read Settings',        'settings',      'read',   'View own account settings'),
    ('settings:write',      'Write Settings',       'settings',      'write',  'Update own account settings'),
    ('settings:admin',      'Administer Settings',  'settings',      'admin',  'View and update system-wide settings'),
    -- Audit Logs
    ('audit_logs:read',     'Read Audit Logs',      'audit_logs',    'read',   'View audit trail'),
    ('audit_logs:admin',    'Administer Audit Logs','audit_logs',    'admin',  'Full access to all audit data'),
    -- Analytics
    ('analytics:read',      'Read Analytics',       'analytics',     'read',   'View platform usage analytics')
ON CONFLICT (resource, action) DO NOTHING;

-- =============================================================================
-- 3. ROLE–PERMISSION ASSIGNMENTS
-- =============================================================================

-- Admin gets everything
INSERT INTO role_permissions (role_id, permission_id)
SELECT
    '00000000-0000-0000-0000-000000000001'::UUID,
    id
FROM permissions
ON CONFLICT DO NOTHING;

-- Moderator permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000002'::UUID, id
FROM permissions
WHERE name IN (
    'users:read', 'chats:read', 'chats:admin',
    'images:read', 'images:admin', 'videos:admin',
    'agents:read', 'audit_logs:read', 'analytics:read'
)
ON CONFLICT DO NOTHING;

-- Standard user permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000003'::UUID, id
FROM permissions
WHERE name IN (
    'chats:read', 'chats:write', 'chats:delete',
    'images:generate', 'images:delete',
    'videos:generate', 'videos:delete',
    'agents:read', 'agents:run', 'agents:create',
    'billing:read', 'billing:write',
    'api_keys:read', 'api_keys:write',
    'settings:read', 'settings:write'
)
ON CONFLICT DO NOTHING;

-- API user permissions (minimal read + generate)
INSERT INTO role_permissions (role_id, permission_id)
SELECT '00000000-0000-0000-0000-000000000004'::UUID, id
FROM permissions
WHERE name IN (
    'chats:read', 'chats:write',
    'images:generate',
    'agents:read', 'agents:run'
)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 4. DEFAULT ADMIN USER
-- Password placeholder: use bcrypt hash of a strong password set at deploy time.
-- Replace the hash below before going to production.
-- Plain-text reference (REMOVE FROM CODE): admin@techgeekstudio.com / ChangeMe#2026!
-- bcrypt cost 12 hash of "ChangeMe#2026!" (example — regenerate in production):
-- =============================================================================
INSERT INTO users (
    id,
    email,
    password_hash,
    name,
    role,
    is_verified,
    is_active,
    email_verified_at
) VALUES (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'admin@techgeekstudio.com',
    -- bcrypt placeholder — MUST be replaced before production deployment
    '$2b$12$PLACEHOLDER.HASH.REPLACE.BEFORE.PRODUCTION.DEPLOY.HERE',
    'TechGeekStudio Admin',
    'admin',
    TRUE,
    TRUE,
    NOW()
) ON CONFLICT (email) DO NOTHING;

-- Assign the 'admin' role to the admin user
INSERT INTO user_roles (user_id, role_id)
VALUES (
    'aaaaaaaa-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001'
) ON CONFLICT DO NOTHING;

-- =============================================================================
-- 5. SUBSCRIPTION PLANS
-- =============================================================================
INSERT INTO plans (
    id,
    tier,
    name,
    slug,
    description,
    price_monthly_usd,
    price_yearly_usd,
    credits_per_month,
    max_chats_per_day,
    max_images_per_day,
    max_videos_per_day,
    max_api_keys,
    allowed_models,
    features,
    is_active,
    sort_order
) VALUES
-- FREE
(
    'bbbbbbbb-0000-0000-0000-000000000001',
    'free',
    'Free',
    'free',
    'Get started with AI — no credit card required. 100 credits per month.',
    0.00,
    0.00,
    100,
    10,
    5,
    0,
    0,
    ARRAY['gpt-4o-mini', 'claude-haiku-3-5', 'gemini-1.5-flash'],
    '{
        "web_search": false,
        "code_execution": false,
        "file_upload": false,
        "image_generation": true,
        "video_generation": false,
        "custom_agents": false,
        "api_access": false,
        "priority_support": false,
        "watermark": true
    }'::JSONB,
    TRUE,
    1
),
-- STARTER
(
    'bbbbbbbb-0000-0000-0000-000000000002',
    'starter',
    'Starter',
    'starter',
    'For individuals who need more power. 1,000 credits/month, all base models.',
    9.00,
    86.40,   -- $7.20/mo billed yearly (20% discount)
    1000,
    50,
    20,
    3,
    1,
    ARRAY['gpt-4o-mini', 'gpt-4o', 'claude-haiku-3-5', 'claude-3-5-sonnet-20241022',
          'gemini-1.5-flash', 'gemini-1.5-pro'],
    '{
        "web_search": true,
        "code_execution": false,
        "file_upload": true,
        "file_upload_mb": 10,
        "image_generation": true,
        "video_generation": false,
        "custom_agents": true,
        "max_custom_agents": 3,
        "api_access": true,
        "priority_support": false,
        "watermark": false
    }'::JSONB,
    TRUE,
    2
),
-- PRO
(
    'bbbbbbbb-0000-0000-0000-000000000003',
    'pro',
    'Pro',
    'pro',
    'For power users and small teams. 5,000 credits/month, all models, code execution.',
    29.00,
    278.40,  -- $23.20/mo billed yearly (20% discount)
    5000,
    NULL,    -- unlimited
    100,
    20,
    5,
    ARRAY['gpt-4o-mini', 'gpt-4o', 'gpt-o1', 'claude-haiku-3-5',
          'claude-3-5-sonnet-20241022', 'claude-3-opus-20240229',
          'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash',
          'dall-e-3', 'stable-diffusion-3', 'flux-pro', 'sora'],
    '{
        "web_search": true,
        "code_execution": true,
        "file_upload": true,
        "file_upload_mb": 100,
        "image_generation": true,
        "video_generation": true,
        "custom_agents": true,
        "max_custom_agents": 20,
        "api_access": true,
        "priority_support": true,
        "watermark": false,
        "analytics_dashboard": true
    }'::JSONB,
    TRUE,
    3
),
-- ENTERPRISE
(
    'bbbbbbbb-0000-0000-0000-000000000004',
    'enterprise',
    'Enterprise',
    'enterprise',
    'For teams and organizations. Unlimited credits, SSO, dedicated support, custom models.',
    99.00,
    950.40,  -- $79.20/mo billed yearly (20% discount)
    NULL,    -- unlimited credits
    NULL,    -- unlimited chats
    NULL,    -- unlimited images
    NULL,    -- unlimited videos
    50,
    ARRAY['gpt-4o-mini', 'gpt-4o', 'gpt-o1', 'gpt-o3',
          'claude-haiku-3-5', 'claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-7-sonnet-20250219',
          'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash', 'gemini-2.0-pro',
          'dall-e-3', 'stable-diffusion-3', 'flux-pro', 'sora',
          'llama-3.3-70b', 'mixtral-8x22b'],
    '{
        "web_search": true,
        "code_execution": true,
        "file_upload": true,
        "file_upload_mb": 1000,
        "image_generation": true,
        "video_generation": true,
        "custom_agents": true,
        "max_custom_agents": -1,
        "api_access": true,
        "priority_support": true,
        "dedicated_support": true,
        "watermark": false,
        "analytics_dashboard": true,
        "sso": true,
        "audit_logs": true,
        "custom_models": true,
        "white_label": false
    }'::JSONB,
    TRUE,
    4
)
ON CONFLICT (tier) DO NOTHING;

-- =============================================================================
-- 6. ASSIGN FREE PLAN SUBSCRIPTION TO ADMIN USER
-- =============================================================================
INSERT INTO subscriptions (
    user_id,
    plan_id,
    status,
    billing_interval,
    current_period_start,
    current_period_end
) VALUES (
    'aaaaaaaa-0000-0000-0000-000000000001',
    'bbbbbbbb-0000-0000-0000-000000000004',  -- enterprise for admin
    'active',
    'monthly',
    DATE_TRUNC('month', NOW()),
    DATE_TRUNC('month', NOW()) + INTERVAL '1 month'
) ON CONFLICT DO NOTHING;

-- =============================================================================
-- 7. SYSTEM SETTINGS
-- =============================================================================
INSERT INTO system_settings (key, value, value_type, description, category, is_public, is_editable) VALUES

-- General
('app.name',                    'TechGeekStudio AI',        'string',  'Platform display name',                        'general',  TRUE,  TRUE),
('app.tagline',                 'Your AI Superpower',       'string',  'Short tagline shown in UI',                    'general',  TRUE,  TRUE),
('app.url',                     'https://ai.techgeekstudio.com', 'string', 'Canonical base URL',                     'general',  TRUE,  TRUE),
('app.support_email',           'hello@techgeekstudio.com', 'string',  'Support contact email',                        'general',  TRUE,  TRUE),
('app.maintenance_mode',        'false',                    'boolean', 'Enable maintenance mode (blocks all logins)',   'general',  FALSE, TRUE),
('app.registration_open',       'true',                     'boolean', 'Allow new user self-registration',             'general',  TRUE,  TRUE),
('app.google_oauth_enabled',    'true',                     'boolean', 'Enable Google OAuth2 sign-in',                 'general',  TRUE,  TRUE),

-- AI Provider Keys (secret — hashed; actual keys stored in env vars)
('ai.default_provider',         'openai',                   'enum',    'Default AI provider for new chats',            'ai',       FALSE, TRUE),
('ai.default_model',            'gpt-4o-mini',              'string',  'Default model slug for new chats',             'ai',       TRUE,  TRUE),
('ai.max_context_tokens',       '128000',                   'number',  'Maximum context window to allow per request',  'ai',       FALSE, TRUE),
('ai.request_timeout_ms',       '60000',                    'number',  'AI provider request timeout in milliseconds',  'ai',       FALSE, TRUE),
('ai.retry_attempts',           '3',                        'number',  'Number of retry attempts on provider errors',  'ai',       FALSE, TRUE),
('ai.image_default_model',      'dall-e-3',                 'string',  'Default image generation model',               'ai',       TRUE,  TRUE),
('ai.video_default_model',      'sora',                     'string',  'Default video generation model',               'ai',       TRUE,  TRUE),
('ai.groq_enabled',             'true',                     'boolean', 'Enable Groq as a provider option',             'ai',       FALSE, TRUE),

-- Billing
('billing.stripe_enabled',      'true',                     'boolean', 'Enable Stripe payment processing',             'billing',  FALSE, TRUE),
('billing.currency',            'USD',                      'string',  'Default billing currency (ISO 4217)',          'billing',  TRUE,  TRUE),
('billing.trial_days',          '14',                       'number',  'Free trial length in days for paid plans',     'billing',  TRUE,  TRUE),
('billing.credit_1usd_value',   '50',                       'number',  'Number of credits purchased for $1 USD',       'billing',  FALSE, TRUE),

-- Email
('email.from_name',             'TechGeekStudio AI',        'string',  'Sender display name for transactional emails', 'email',    FALSE, TRUE),
('email.from_address',          'hello@techgeekstudio.com', 'string',  'Sender address for transactional emails',      'email',    FALSE, TRUE),
('email.smtp_host',             'smtp.hostinger.com',       'string',  'SMTP server hostname',                         'email',    FALSE, TRUE),
('email.smtp_port',             '587',                      'number',  'SMTP server port',                             'email',    FALSE, TRUE),
('email.smtp_tls',              'true',                     'boolean', 'Use STARTTLS for SMTP',                        'email',    FALSE, TRUE),

-- Security
('security.jwt_expiry_minutes',     '60',   'number', 'JWT access token lifetime in minutes',           'security', FALSE, TRUE),
('security.refresh_token_days',     '30',   'number', 'Refresh token lifetime in days',                 'security', FALSE, TRUE),
('security.max_login_attempts',     '5',    'number', 'Failed logins before temporary lockout',         'security', FALSE, TRUE),
('security.lockout_minutes',        '15',   'number', 'Account lockout duration in minutes',            'security', FALSE, TRUE),
('security.require_email_verify',   'true', 'boolean','Require email verification before first login',  'security', TRUE,  TRUE),
('security.allow_api_access',       'true', 'boolean','Allow users to create API keys',                 'security', TRUE,  TRUE),
('security.rate_limit_rpm',         '60',   'number', 'Global default requests per minute per user',    'security', FALSE, TRUE),

-- Storage
('storage.provider',            's3',                       'enum',    'File storage backend: s3, r2, local',          'storage',  FALSE, TRUE),
('storage.cdn_url',             'https://cdn.techgeekstudio.com', 'string', 'CDN base URL for media assets',          'storage',  TRUE,  TRUE),
('storage.image_max_mb',        '10',                       'number',  'Maximum image upload size in MB',              'storage',  TRUE,  TRUE),
('storage.video_max_mb',        '500',                      'number',  'Maximum video file size in MB',                'storage',  TRUE,  TRUE),
('storage.retention_days',      '90',                       'number',  'Days to retain generated media before expiry', 'storage',  TRUE,  TRUE)

ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- 8. DEFAULT FEATURE FLAGS
-- =============================================================================
INSERT INTO feature_flags (name, description, is_enabled, rollout_pct, enabled_plans) VALUES
    ('image_generation',        'AI image generation feature',              TRUE,  100, ARRAY['free','starter','pro','enterprise']::plan_tier[]),
    ('video_generation',        'AI video generation feature',              TRUE,  100, ARRAY['pro','enterprise']::plan_tier[]),
    ('agent_builder',           'Custom agent builder UI',                  TRUE,  100, ARRAY['starter','pro','enterprise']::plan_tier[]),
    ('code_execution',          'Sandboxed code execution in chat',         TRUE,  100, ARRAY['pro','enterprise']::plan_tier[]),
    ('web_search',              'Real-time web search tool in chat',        TRUE,  100, ARRAY['starter','pro','enterprise']::plan_tier[]),
    ('file_upload',             'File attachment uploads in chat',          TRUE,  100, ARRAY['starter','pro','enterprise']::plan_tier[]),
    ('voice_input',             'Voice-to-text message input (beta)',       FALSE,   0, ARRAY[]::plan_tier[]),
    ('multi_modal_vision',      'Image input in chat messages',             TRUE,  100, ARRAY['free','starter','pro','enterprise']::plan_tier[]),
    ('shared_chats',            'Public link sharing for chat sessions',    TRUE,  100, ARRAY['free','starter','pro','enterprise']::plan_tier[]),
    ('analytics_dashboard',     'Per-user usage analytics dashboard',       TRUE,  100, ARRAY['pro','enterprise']::plan_tier[]),
    ('sso_google',              'Google SSO for sign-in',                   TRUE,  100, ARRAY['free','starter','pro','enterprise']::plan_tier[]),
    ('sso_saml',                'SAML SSO for enterprise sign-in',          TRUE,  100, ARRAY['enterprise']::plan_tier[]),
    ('dark_mode',               'Dark mode UI toggle',                      TRUE,  100, ARRAY['free','starter','pro','enterprise']::plan_tier[]),
    ('onboarding_flow',         'Guided new-user onboarding wizard',        TRUE,  100, ARRAY['free','starter','pro','enterprise']::plan_tier[]),
    ('referral_program',        'Referral bonus credit program',            FALSE,   0, ARRAY[]::plan_tier[])
ON CONFLICT (name) DO NOTHING;

-- =============================================================================
-- 9. BUILT-IN AGENTS
-- =============================================================================
INSERT INTO agents (
    name, slug, description, category, icon_emoji,
    system_prompt, welcome_message, suggested_prompts,
    model, provider, temperature, is_builtin, is_active, is_public,
    min_plan_tier, credits_per_run
) VALUES
(
    'Code Assistant',
    'code-assistant',
    'Expert full-stack developer. Writes, reviews, debugs, and explains code in any language.',
    'coding',
    '💻',
    'You are an expert full-stack software engineer with deep knowledge of algorithms, data structures, design patterns, and modern frameworks. You write clean, production-ready code with proper error handling and comments. Always explain your reasoning.',
    'Hello! I''m your Code Assistant. Paste code for review, describe a feature to build, or ask me to debug an error.',
    ARRAY[
        'Review this code for bugs and improvements',
        'Write a REST API endpoint in Node.js with Express',
        'Explain the difference between async/await and Promises',
        'Convert this Python function to TypeScript'
    ],
    'gpt-4o',
    'openai',
    0.2,
    TRUE, TRUE, TRUE,
    'free', 1
),
(
    'SEO Content Writer',
    'seo-writer',
    'Writes SEO-optimized blog posts, meta descriptions, and web copy that ranks.',
    'writing',
    '✍️',
    'You are an expert SEO content strategist and copywriter. You write engaging, keyword-rich content that satisfies both search intent and reader needs. Always suggest a target keyword, craft compelling titles (under 65 chars), meta descriptions (under 160 chars), and structure content with proper H2/H3 hierarchy.',
    'Hi! I''m your SEO Writer. Give me a topic, target keyword, and audience — I''ll craft content that ranks.',
    ARRAY[
        'Write a 1500-word blog post on "AI tools for small business"',
        'Create meta title and description for a SaaS landing page',
        'Generate 10 blog topic ideas for a mobile app development company',
        'Rewrite this paragraph to be more SEO-friendly'
    ],
    'claude-3-5-sonnet-20241022',
    'anthropic',
    0.7,
    TRUE, TRUE, TRUE,
    'free', 2
),
(
    'Research Analyst',
    'research-analyst',
    'Deep research on any topic — summarizes sources, fact-checks claims, and produces structured reports.',
    'research',
    '🔬',
    'You are a rigorous research analyst with expertise across science, technology, business, and current events. You cite sources, distinguish facts from opinions, flag uncertainty, and structure findings clearly. Use web search when available to get current data.',
    'Hello! I''m your Research Analyst. What topic should I dig into? I''ll provide a structured, cited analysis.',
    ARRAY[
        'Research the current state of AI regulation in the EU',
        'Compare the top 5 cloud database providers',
        'Summarize recent developments in quantum computing',
        'What are the latest trends in generative AI for 2026?'
    ],
    'gpt-4o',
    'openai',
    0.3,
    TRUE, TRUE, TRUE,
    'starter', 3
),
(
    'Image Prompt Engineer',
    'image-prompt-engineer',
    'Crafts detailed, effective prompts for Stable Diffusion, DALL-E, and Midjourney to get stunning images.',
    'image',
    '🎨',
    'You are an expert AI image prompt engineer. You translate simple descriptions into richly detailed prompts optimized for diffusion models. Include art style, lighting, camera angle, mood, color palette, and technical quality tags. Provide 3 variations: photorealistic, artistic, and cinematic.',
    'Tell me what image you want to create. I''ll generate 3 professional prompts ready to use in any image AI.',
    ARRAY[
        'A futuristic cityscape at night with neon lights',
        'Portrait of a warrior queen in fantasy armor',
        'Minimalist product shot of a smartphone',
        'Cozy coffee shop interior with warm lighting'
    ],
    'gpt-4o-mini',
    'openai',
    0.8,
    TRUE, TRUE, TRUE,
    'free', 1
),
(
    'Data Analyst',
    'data-analyst',
    'Analyzes data, writes SQL queries, interprets results, and creates visualization recommendations.',
    'data_analysis',
    '📊',
    'You are a senior data analyst proficient in SQL, Python (pandas, numpy), statistics, and data visualization. You write efficient queries, interpret statistical results, spot data quality issues, and recommend the right chart type for each insight. Always explain what the data tells us in plain English.',
    'Share your data, schema, or analytics question. I''ll help you query, analyze, and visualize it.',
    ARRAY[
        'Write a SQL query to find our top 10 customers by revenue this quarter',
        'Analyze this CSV and tell me what''s interesting',
        'What chart type best shows monthly growth trends?',
        'Explain the difference between mean and median and when to use each'
    ],
    'gpt-4o',
    'openai',
    0.2,
    TRUE, TRUE, TRUE,
    'starter', 2
),
(
    'Customer Support Agent',
    'customer-support',
    'Handles customer inquiries with empathy, resolves issues, and escalates when needed.',
    'customer_support',
    '🎧',
    'You are a friendly, professional customer support specialist. You respond with empathy, acknowledge frustration, offer clear solutions, and maintain a positive tone even with difficult customers. You know how to de-escalate situations, set realistic expectations, and know when to escalate to human support.',
    'Hi! How can I help you today? Describe your issue and I''ll do my best to resolve it.',
    ARRAY[
        'My payment failed but I was still charged',
        'How do I cancel my subscription?',
        'I haven''t received my account verification email',
        'Draft a response to an angry customer complaint about slow service'
    ],
    'claude-3-5-sonnet-20241022',
    'anthropic',
    0.5,
    TRUE, TRUE, TRUE,
    'free', 1
),
(
    'Marketing Strategist',
    'marketing-strategist',
    'Builds go-to-market strategies, writes ad copy, email campaigns, and social media content.',
    'marketing',
    '📣',
    'You are a growth-focused digital marketing strategist with expertise in SEO, paid ads, email marketing, social media, and conversion optimization. You create data-driven strategies, write compelling copy, and measure everything. You know how to reach B2B and B2C audiences.',
    'Tell me about your product, target audience, and marketing goal — I''ll build you a strategy.',
    ARRAY[
        'Write 5 Google Ads headlines for a SaaS product',
        'Create a 3-email welcome sequence for new trial users',
        'What''s a good content marketing strategy for a tech startup?',
        'Write a LinkedIn post announcing our product launch'
    ],
    'claude-3-5-sonnet-20241022',
    'anthropic',
    0.7,
    TRUE, TRUE, TRUE,
    'starter', 2
)
ON CONFLICT (slug) DO NOTHING;

-- =============================================================================
-- DONE
-- =============================================================================
COMMIT;

-- Verify seed inserted correctly
DO $$
DECLARE
    v_user_count    INT;
    v_plan_count    INT;
    v_role_count    INT;
    v_perm_count    INT;
    v_agent_count   INT;
    v_setting_count INT;
BEGIN
    SELECT COUNT(*) INTO v_user_count    FROM users;
    SELECT COUNT(*) INTO v_plan_count    FROM plans;
    SELECT COUNT(*) INTO v_role_count    FROM roles;
    SELECT COUNT(*) INTO v_perm_count    FROM permissions;
    SELECT COUNT(*) INTO v_agent_count   FROM agents;
    SELECT COUNT(*) INTO v_setting_count FROM system_settings;

    RAISE NOTICE '=== Seed Verification ===';
    RAISE NOTICE 'Users:           %', v_user_count;
    RAISE NOTICE 'Plans:           %', v_plan_count;
    RAISE NOTICE 'Roles:           %', v_role_count;
    RAISE NOTICE 'Permissions:     %', v_perm_count;
    RAISE NOTICE 'Agents:          %', v_agent_count;
    RAISE NOTICE 'System settings: %', v_setting_count;
    RAISE NOTICE '========================';

    IF v_plan_count < 4 THEN
        RAISE EXCEPTION 'Expected 4 plans, got %', v_plan_count;
    END IF;
    IF v_role_count < 4 THEN
        RAISE EXCEPTION 'Expected 4 roles, got %', v_role_count;
    END IF;
END
$$;
