-- =============================================================================
-- Migration: 005_create_ai_usage.sql
-- Description: AI request usage logs and model performance metrics
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- Enum for request types
CREATE TYPE ai_request_type AS ENUM (
    'chat_completion',
    'image_generation',
    'image_edit',
    'image_variation',
    'video_generation',
    'audio_transcription',
    'audio_speech',
    'embedding',
    'moderation',
    'agent_run',
    'function_call'
);

CREATE TYPE ai_request_status AS ENUM ('success', 'error', 'timeout', 'rate_limited', 'content_filtered');

-- =============================================================================
-- Table: ai_usage_logs
-- One row per API call to any AI provider
-- =============================================================================
CREATE TABLE IF NOT EXISTS ai_usage_logs (
    id                  UUID                PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID                NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_id          UUID                NULL,   -- chat_id, agent_run_id, etc.
    session_type        VARCHAR(50)         NULL,   -- 'chat', 'agent', 'direct_api'
    model               VARCHAR(150)        NOT NULL,
    provider            VARCHAR(100)        NOT NULL,
    request_type        ai_request_type     NOT NULL,
    status              ai_request_status   NOT NULL DEFAULT 'success',
    prompt_tokens       INTEGER             NOT NULL DEFAULT 0,
    completion_tokens   INTEGER             NOT NULL DEFAULT 0,
    total_tokens        INTEGER             GENERATED ALWAYS AS (prompt_tokens + completion_tokens) STORED,
    cost_usd            NUMERIC(10,6)       NOT NULL DEFAULT 0,
    credits_charged     INTEGER             NOT NULL DEFAULT 0,
    latency_ms          INTEGER             NULL,       -- wall-clock ms from request to last byte
    ttfb_ms             INTEGER             NULL,       -- time to first byte (streaming)
    error_code          VARCHAR(100)        NULL,
    error_message       TEXT                NULL,
    request_id          VARCHAR(255)        NULL,       -- provider's own request ID for debugging
    temperature         NUMERIC(3,2)        NULL,
    max_tokens          INTEGER             NULL,
    stream              BOOLEAN             NOT NULL DEFAULT FALSE,
    ip_address          INET                NULL,
    user_agent          TEXT                NULL,
    created_at          TIMESTAMPTZ         NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Monthly partitions — extend as needed
CREATE TABLE ai_usage_logs_2026_07 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');
CREATE TABLE ai_usage_logs_2026_08 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');
CREATE TABLE ai_usage_logs_2026_09 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');
CREATE TABLE ai_usage_logs_2026_10 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');
CREATE TABLE ai_usage_logs_2026_11 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE ai_usage_logs_2026_12 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE ai_usage_logs_2027_01 PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2027-01-01') TO ('2027-02-01');

-- Default catch-all partition for future months
CREATE TABLE ai_usage_logs_future PARTITION OF ai_usage_logs
    FOR VALUES FROM ('2027-02-01') TO (MAXVALUE);

-- Indexes (apply to each partition automatically in PG14+)
CREATE INDEX idx_ai_usage_user_id       ON ai_usage_logs (user_id, created_at DESC);
CREATE INDEX idx_ai_usage_model         ON ai_usage_logs (model);
CREATE INDEX idx_ai_usage_provider      ON ai_usage_logs (provider);
CREATE INDEX idx_ai_usage_request_type  ON ai_usage_logs (request_type);
CREATE INDEX idx_ai_usage_status        ON ai_usage_logs (status);
CREATE INDEX idx_ai_usage_session       ON ai_usage_logs (session_id) WHERE session_id IS NOT NULL;
CREATE INDEX idx_ai_usage_created_at    ON ai_usage_logs (created_at DESC);

-- =============================================================================
-- Table: model_performance
-- Aggregated hourly stats per model for dashboards and anomaly detection
-- =============================================================================
CREATE TABLE IF NOT EXISTS model_performance (
    id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    model               VARCHAR(150) NOT NULL,
    provider            VARCHAR(100) NOT NULL,
    bucket              TIMESTAMPTZ  NOT NULL,   -- truncated to hour: DATE_TRUNC('hour', now())
    request_count       INTEGER      NOT NULL DEFAULT 0,
    success_count       INTEGER      NOT NULL DEFAULT 0,
    error_count         INTEGER      NOT NULL DEFAULT 0,
    timeout_count       INTEGER      NOT NULL DEFAULT 0,
    total_prompt_tokens     BIGINT   NOT NULL DEFAULT 0,
    total_completion_tokens BIGINT   NOT NULL DEFAULT 0,
    total_cost_usd      NUMERIC(14,6) NOT NULL DEFAULT 0,
    avg_latency_ms      NUMERIC(10,2) NULL,
    p50_latency_ms      NUMERIC(10,2) NULL,
    p95_latency_ms      NUMERIC(10,2) NULL,
    p99_latency_ms      NUMERIC(10,2) NULL,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (model, provider, bucket)
);

CREATE INDEX idx_model_perf_model_bucket ON model_performance (model, bucket DESC);
CREATE INDEX idx_model_perf_bucket       ON model_performance (bucket DESC);

CREATE TRIGGER set_model_perf_updated_at
    BEFORE UPDATE ON model_performance
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: daily_usage_summary
-- Pre-aggregated daily usage per user (for billing and quota enforcement)
-- =============================================================================
CREATE TABLE IF NOT EXISTS daily_usage_summary (
    id                  UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id             UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date                DATE        NOT NULL,
    chat_requests       INTEGER     NOT NULL DEFAULT 0,
    image_requests      INTEGER     NOT NULL DEFAULT 0,
    video_requests      INTEGER     NOT NULL DEFAULT 0,
    total_tokens        BIGINT      NOT NULL DEFAULT 0,
    total_cost_usd      NUMERIC(10,6) NOT NULL DEFAULT 0,
    credits_used        INTEGER     NOT NULL DEFAULT 0,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, date)
);

CREATE INDEX idx_daily_usage_user_date ON daily_usage_summary (user_id, date DESC);
CREATE INDEX idx_daily_usage_date      ON daily_usage_summary (date DESC);

CREATE TRIGGER set_daily_usage_updated_at
    BEFORE UPDATE ON daily_usage_summary
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- View: v_user_usage_this_month
-- =============================================================================
CREATE OR REPLACE VIEW v_user_usage_this_month AS
SELECT
    user_id,
    DATE_TRUNC('month', date)  AS month,
    SUM(chat_requests)         AS chat_requests,
    SUM(image_requests)        AS image_requests,
    SUM(video_requests)        AS video_requests,
    SUM(total_tokens)          AS total_tokens,
    SUM(total_cost_usd)        AS total_cost_usd,
    SUM(credits_used)          AS credits_used
FROM daily_usage_summary
WHERE date >= DATE_TRUNC('month', CURRENT_DATE)
GROUP BY user_id, DATE_TRUNC('month', date);

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE ai_usage_logs          IS 'Immutable per-request log of every AI API call; range-partitioned by month';
COMMENT ON TABLE model_performance      IS 'Hourly aggregated performance metrics per AI model';
COMMENT ON TABLE daily_usage_summary    IS 'Daily pre-aggregated usage per user for quota and billing';
COMMENT ON COLUMN ai_usage_logs.total_tokens IS 'Computed: prompt_tokens + completion_tokens';
COMMENT ON COLUMN model_performance.bucket   IS 'Hour-truncated timestamp (DATE_TRUNC hour)';
