-- =============================================================================
-- Migration: 007_create_agents.sql
-- Description: Built-in AI agents and execution run tracking
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- Enums
CREATE TYPE agent_category AS ENUM (
    'writing',
    'coding',
    'research',
    'data_analysis',
    'image',
    'video',
    'seo',
    'marketing',
    'customer_support',
    'productivity',
    'finance',
    'education',
    'custom'
);

CREATE TYPE agent_run_status AS ENUM (
    'queued',
    'running',
    'completed',
    'failed',
    'canceled',
    'paused'
);

CREATE TYPE agent_step_type AS ENUM (
    'llm_call',
    'tool_call',
    'code_execution',
    'web_search',
    'file_read',
    'file_write',
    'user_input',
    'branch',
    'loop'
);

-- =============================================================================
-- Table: agents
-- Built-in and user-created agent definitions
-- =============================================================================
CREATE TABLE IF NOT EXISTS agents (
    id                  UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    name                VARCHAR(255)    NOT NULL,
    slug                VARCHAR(255)    NOT NULL UNIQUE,
    description         TEXT            NOT NULL,
    long_description    TEXT            NULL,
    category            agent_category  NOT NULL DEFAULT 'custom',
    icon_url            TEXT            NULL,
    icon_emoji          VARCHAR(10)     NULL,
    system_prompt       TEXT            NOT NULL,
    welcome_message     TEXT            NULL,
    suggested_prompts   TEXT[]          NOT NULL DEFAULT '{}',
    model               VARCHAR(150)    NOT NULL,       -- default model for this agent
    provider            VARCHAR(100)    NOT NULL,
    temperature         NUMERIC(3,2)    NOT NULL DEFAULT 0.7,
    max_tokens          INTEGER         NULL,
    tools               JSONB           NOT NULL DEFAULT '[]',  -- tool definitions
    capabilities        TEXT[]          NOT NULL DEFAULT '{}',  -- e.g. ['web_search', 'code_exec']
    is_builtin          BOOLEAN         NOT NULL DEFAULT FALSE,
    is_active           BOOLEAN         NOT NULL DEFAULT TRUE,
    is_public           BOOLEAN         NOT NULL DEFAULT TRUE,
    created_by          UUID            NULL REFERENCES users(id) ON DELETE SET NULL,
    credits_per_run     INTEGER         NOT NULL DEFAULT 1,
    min_plan_tier       plan_tier       NOT NULL DEFAULT 'free',
    run_count           BIGINT          NOT NULL DEFAULT 0,
    avg_rating          NUMERIC(3,2)    NULL,
    rating_count        INTEGER         NOT NULL DEFAULT 0,
    tags                TEXT[]          NOT NULL DEFAULT '{}',
    metadata            JSONB           NOT NULL DEFAULT '{}',
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agents_slug        ON agents (slug);
CREATE INDEX idx_agents_category    ON agents (category);
CREATE INDEX idx_agents_is_active   ON agents (is_active);
CREATE INDEX idx_agents_is_builtin  ON agents (is_builtin);
CREATE INDEX idx_agents_created_by  ON agents (created_by) WHERE created_by IS NOT NULL;
CREATE INDEX idx_agents_min_plan    ON agents (min_plan_tier);

CREATE TRIGGER set_agents_updated_at
    BEFORE UPDATE ON agents
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: agent_versions
-- Immutable version history of agent definitions
-- =============================================================================
CREATE TABLE IF NOT EXISTS agent_versions (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id        UUID        NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    version         INTEGER     NOT NULL,
    system_prompt   TEXT        NOT NULL,
    model           VARCHAR(150) NOT NULL,
    tools           JSONB       NOT NULL DEFAULT '[]',
    config_snapshot JSONB       NOT NULL DEFAULT '{}',  -- full agent config at this version
    published_by    UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (agent_id, version)
);

CREATE INDEX idx_agent_versions_agent_id ON agent_versions (agent_id, version DESC);

-- =============================================================================
-- Table: agent_runs
-- Every execution of an agent by a user
-- =============================================================================
CREATE TABLE IF NOT EXISTS agent_runs (
    id                  UUID                PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id            UUID                NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    agent_version       INTEGER             NOT NULL,
    user_id             UUID                NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id             UUID                NULL,   -- linked chat if agent creates a chat thread
    status              agent_run_status    NOT NULL DEFAULT 'queued',
    input               JSONB               NOT NULL DEFAULT '{}',   -- user-provided inputs
    output              JSONB               NULL,                    -- final structured output
    output_text         TEXT                NULL,                    -- human-readable output
    total_tokens        INTEGER             NOT NULL DEFAULT 0,
    total_cost_usd      NUMERIC(10,6)       NOT NULL DEFAULT 0,
    credits_charged     INTEGER             NOT NULL DEFAULT 0,
    steps_completed     INTEGER             NOT NULL DEFAULT 0,
    error_message       TEXT                NULL,
    started_at          TIMESTAMPTZ         NULL,
    completed_at        TIMESTAMPTZ         NULL,
    duration_ms         INTEGER             GENERATED ALWAYS AS (
                            CASE WHEN started_at IS NOT NULL AND completed_at IS NOT NULL
                            THEN EXTRACT(EPOCH FROM (completed_at - started_at))::INTEGER * 1000
                            ELSE NULL END
                        ) STORED,
    metadata            JSONB               NOT NULL DEFAULT '{}',
    created_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agent_runs_agent_id    ON agent_runs (agent_id);
CREATE INDEX idx_agent_runs_user_id     ON agent_runs (user_id);
CREATE INDEX idx_agent_runs_status      ON agent_runs (status);
CREATE INDEX idx_agent_runs_created_at  ON agent_runs (created_at DESC);
CREATE INDEX idx_agent_runs_chat_id     ON agent_runs (chat_id) WHERE chat_id IS NOT NULL;

CREATE TRIGGER set_agent_runs_updated_at
    BEFORE UPDATE ON agent_runs
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: agent_run_steps
-- Individual steps within a run (for transparency and debugging)
-- =============================================================================
CREATE TABLE IF NOT EXISTS agent_run_steps (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    run_id          UUID            NOT NULL REFERENCES agent_runs(id) ON DELETE CASCADE,
    step_number     INTEGER         NOT NULL,
    step_type       agent_step_type NOT NULL,
    name            VARCHAR(255)    NULL,
    input           JSONB           NOT NULL DEFAULT '{}',
    output          JSONB           NULL,
    model           VARCHAR(150)    NULL,
    tokens_used     INTEGER         NOT NULL DEFAULT 0,
    cost_usd        NUMERIC(10,6)   NOT NULL DEFAULT 0,
    latency_ms      INTEGER         NULL,
    status          agent_run_status NOT NULL DEFAULT 'running',
    error_message   TEXT            NULL,
    started_at      TIMESTAMPTZ     NULL,
    completed_at    TIMESTAMPTZ     NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_agent_steps_run_id     ON agent_run_steps (run_id, step_number ASC);

-- =============================================================================
-- Table: agent_ratings
-- User star ratings + reviews for agents
-- =============================================================================
CREATE TABLE IF NOT EXISTS agent_ratings (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    agent_id    UUID        NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    run_id      UUID        NULL REFERENCES agent_runs(id) ON DELETE SET NULL,
    rating      SMALLINT    NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review      TEXT        NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (agent_id, user_id)
);

CREATE INDEX idx_agent_ratings_agent_id ON agent_ratings (agent_id);
CREATE INDEX idx_agent_ratings_user_id  ON agent_ratings (user_id);

-- Trigger to update avg_rating on agents
CREATE OR REPLACE FUNCTION sync_agent_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE agents SET
        avg_rating    = (SELECT AVG(rating) FROM agent_ratings WHERE agent_id = NEW.agent_id),
        rating_count  = (SELECT COUNT(*)    FROM agent_ratings WHERE agent_id = NEW.agent_id),
        updated_at    = NOW()
    WHERE id = NEW.agent_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_agent_rating_after_upsert
    AFTER INSERT OR UPDATE ON agent_ratings
    FOR EACH ROW
    EXECUTE FUNCTION sync_agent_rating();

CREATE TRIGGER set_agent_ratings_updated_at
    BEFORE UPDATE ON agent_ratings
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- Trigger to increment run_count on agents
CREATE OR REPLACE FUNCTION increment_agent_run_count()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'completed' AND (OLD.status IS NULL OR OLD.status <> 'completed') THEN
        UPDATE agents SET run_count = run_count + 1, updated_at = NOW()
        WHERE id = NEW.agent_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER increment_run_count_on_complete
    AFTER INSERT OR UPDATE ON agent_runs
    FOR EACH ROW
    EXECUTE FUNCTION increment_agent_run_count();

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE agents             IS 'AI agent definitions — both built-in and user-created';
COMMENT ON TABLE agent_versions     IS 'Immutable versioned snapshots of agent configs';
COMMENT ON TABLE agent_runs         IS 'Per-execution records tracking status, tokens, cost, output';
COMMENT ON TABLE agent_run_steps    IS 'Individual step trace within an agent run for debugging';
COMMENT ON TABLE agent_ratings      IS 'User star ratings and written reviews per agent';
COMMENT ON COLUMN agent_runs.duration_ms IS 'Auto-computed wall-clock duration in milliseconds';
