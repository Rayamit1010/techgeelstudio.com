-- =============================================================================
-- Migration: 010_create_settings.sql
-- Description: System-wide configuration and per-user preference settings
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- Enum for setting data types (used for validation / UI rendering)
CREATE TYPE setting_type AS ENUM (
    'string',
    'number',
    'boolean',
    'json',
    'secret',     -- encrypted at rest; never returned in plain text
    'enum'
);

-- =============================================================================
-- Table: system_settings
-- Key-value store for platform-wide configuration
-- =============================================================================
CREATE TABLE IF NOT EXISTS system_settings (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    key             VARCHAR(255)    NOT NULL UNIQUE,
    value           TEXT            NULL,
    value_type      setting_type    NOT NULL DEFAULT 'string',
    description     TEXT            NULL,
    category        VARCHAR(100)    NOT NULL DEFAULT 'general',  -- 'general', 'billing', 'ai', 'email', 'security'
    is_public       BOOLEAN         NOT NULL DEFAULT FALSE,      -- TRUE = safe to expose to frontend
    is_editable     BOOLEAN         NOT NULL DEFAULT TRUE,       -- FALSE = read-only (set at deploy time)
    allowed_values  TEXT[]          NULL,                        -- for enum type; NULL = any value
    default_value   TEXT            NULL,
    updated_by      UUID            NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_system_settings_key      ON system_settings (key);
CREATE INDEX idx_system_settings_category ON system_settings (category);
CREATE INDEX idx_system_settings_public   ON system_settings (is_public) WHERE is_public = TRUE;

CREATE TRIGGER set_system_settings_updated_at
    BEFORE UPDATE ON system_settings
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: system_settings_history
-- Audit trail of every change to a system setting
-- =============================================================================
CREATE TABLE IF NOT EXISTS system_settings_history (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_id  UUID        NOT NULL REFERENCES system_settings(id) ON DELETE CASCADE,
    key         VARCHAR(255) NOT NULL,
    old_value   TEXT        NULL,
    new_value   TEXT        NULL,
    changed_by  UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ssh_setting_id  ON system_settings_history (setting_id, created_at DESC);

-- Auto-capture history on system_settings change
CREATE OR REPLACE FUNCTION audit_system_setting_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.value IS DISTINCT FROM NEW.value THEN
        INSERT INTO system_settings_history (setting_id, key, old_value, new_value, changed_by)
        VALUES (OLD.id, OLD.key, OLD.value, NEW.value, NEW.updated_by);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER capture_system_setting_history
    AFTER UPDATE ON system_settings
    FOR EACH ROW
    EXECUTE FUNCTION audit_system_setting_change();

-- =============================================================================
-- Table: user_settings
-- Per-user preference store (UI theme, notification prefs, AI defaults, etc.)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_settings (
    id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,

    -- UI & display
    theme               VARCHAR(20)  NOT NULL DEFAULT 'system',     -- 'light', 'dark', 'system'
    language            VARCHAR(10)  NOT NULL DEFAULT 'en',
    timezone            VARCHAR(100) NOT NULL DEFAULT 'UTC',
    date_format         VARCHAR(30)  NOT NULL DEFAULT 'YYYY-MM-DD',
    time_format         VARCHAR(10)  NOT NULL DEFAULT '24h',        -- '12h', '24h'

    -- AI defaults
    default_model       VARCHAR(150) NULL,
    default_provider    VARCHAR(100) NULL,
    default_temperature NUMERIC(3,2) NULL,
    default_max_tokens  INTEGER      NULL,
    stream_responses    BOOLEAN      NOT NULL DEFAULT TRUE,
    show_token_counts   BOOLEAN      NOT NULL DEFAULT FALSE,
    show_cost_estimates BOOLEAN      NOT NULL DEFAULT FALSE,

    -- Chat preferences
    enter_sends         BOOLEAN      NOT NULL DEFAULT TRUE,   -- Enter = send; Shift+Enter = newline
    chat_font_size      VARCHAR(10)  NOT NULL DEFAULT 'md',   -- 'sm', 'md', 'lg'
    code_theme          VARCHAR(50)  NOT NULL DEFAULT 'github-dark',
    auto_title_chats    BOOLEAN      NOT NULL DEFAULT TRUE,
    save_chat_history   BOOLEAN      NOT NULL DEFAULT TRUE,

    -- Notifications
    email_notifications         BOOLEAN     NOT NULL DEFAULT TRUE,
    email_marketing             BOOLEAN     NOT NULL DEFAULT FALSE,
    email_weekly_digest         BOOLEAN     NOT NULL DEFAULT TRUE,
    push_notifications          BOOLEAN     NOT NULL DEFAULT TRUE,
    notify_on_agent_complete    BOOLEAN     NOT NULL DEFAULT TRUE,
    notify_on_low_credits       BOOLEAN     NOT NULL DEFAULT TRUE,
    low_credits_threshold       INTEGER     NOT NULL DEFAULT 20,    -- notify when credits < this

    -- Privacy
    share_usage_analytics       BOOLEAN     NOT NULL DEFAULT TRUE,
    allow_model_training        BOOLEAN     NOT NULL DEFAULT FALSE,

    -- Extended / future preferences stored as JSON
    extended_prefs      JSONB       NOT NULL DEFAULT '{}',

    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_settings_user_id ON user_settings (user_id);

CREATE TRIGGER set_user_settings_updated_at
    BEFORE UPDATE ON user_settings
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: feature_flags
-- Runtime feature toggles per plan tier, user, or globally
-- =============================================================================
CREATE TABLE IF NOT EXISTS feature_flags (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(255) NOT NULL UNIQUE,
    description     TEXT        NULL,
    is_enabled      BOOLEAN     NOT NULL DEFAULT FALSE,     -- global default
    rollout_pct     SMALLINT    NOT NULL DEFAULT 0          -- 0-100; percentage of users to enable for
        CHECK (rollout_pct BETWEEN 0 AND 100),
    enabled_plans   plan_tier[] NOT NULL DEFAULT '{}',     -- enable for specific plan tiers
    enabled_user_ids UUID[]      NOT NULL DEFAULT '{}',    -- specific user overrides
    disabled_user_ids UUID[]     NOT NULL DEFAULT '{}',    -- explicit per-user disables
    metadata        JSONB       NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_feature_flags_name       ON feature_flags (name);
CREATE INDEX idx_feature_flags_enabled    ON feature_flags (is_enabled);

CREATE TRIGGER set_feature_flags_updated_at
    BEFORE UPDATE ON feature_flags
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Helper function: get_system_setting
-- Returns the typed value of a setting, with optional default fallback
-- =============================================================================
CREATE OR REPLACE FUNCTION get_system_setting(p_key VARCHAR, p_default TEXT DEFAULT NULL)
RETURNS TEXT AS $$
DECLARE
    v_value TEXT;
BEGIN
    SELECT value INTO v_value FROM system_settings WHERE key = p_key AND is_editable = TRUE;
    RETURN COALESCE(v_value, p_default);
END;
$$ LANGUAGE plpgsql STABLE;

-- =============================================================================
-- Helper function: upsert_user_settings
-- Creates default user settings row on first user creation
-- =============================================================================
CREATE OR REPLACE FUNCTION create_default_user_settings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_settings (user_id) VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER create_user_settings_on_signup
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION create_default_user_settings();

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE system_settings            IS 'Platform-wide key-value configuration; history auto-captured';
COMMENT ON TABLE system_settings_history    IS 'Full change history for every system setting update';
COMMENT ON TABLE user_settings              IS 'Per-user UI and AI preferences; one row per user';
COMMENT ON TABLE feature_flags              IS 'Runtime feature toggles with plan/user/percentage rollout controls';
COMMENT ON COLUMN system_settings.is_public IS 'TRUE = value may be returned to authenticated frontend clients';
COMMENT ON COLUMN system_settings.is_editable IS 'FALSE = read-only; settable only via environment/deploy config';
COMMENT ON COLUMN feature_flags.rollout_pct IS 'Percentage of users (0-100) to receive this flag when is_enabled = TRUE';
