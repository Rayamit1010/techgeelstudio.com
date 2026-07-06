-- =============================================================================
-- Migration: 008_create_api_keys.sql
-- Description: API keys for programmatic access
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- =============================================================================
-- Table: api_keys
-- =============================================================================
CREATE TABLE IF NOT EXISTS api_keys (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,              -- human-readable label, e.g. "Production App"
    key_prefix      VARCHAR(16)  NOT NULL,              -- first 8 chars shown in UI: tgs_live_XXXXXXXX
    key_hash        TEXT         NOT NULL UNIQUE,       -- SHA-256 hash of the full key
    permissions     TEXT[]       NOT NULL DEFAULT '{}', -- e.g. ['chats:read', 'chats:write', 'images:generate']
    allowed_ips     INET[]       NULL,                  -- NULL = any IP; restrict to CIDR list
    rate_limit_rpm  INTEGER      NULL,                  -- requests per minute; NULL = plan default
    last_used_at    TIMESTAMPTZ  NULL,
    last_used_ip    INET         NULL,
    use_count       BIGINT       NOT NULL DEFAULT 0,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    expires_at      TIMESTAMPTZ  NULL,                  -- NULL = never expires
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_keys_user_id    ON api_keys (user_id);
CREATE INDEX idx_api_keys_key_hash   ON api_keys (key_hash);
CREATE INDEX idx_api_keys_is_active  ON api_keys (is_active);
CREATE INDEX idx_api_keys_expires_at ON api_keys (expires_at) WHERE expires_at IS NOT NULL;

CREATE TRIGGER set_api_keys_updated_at
    BEFORE UPDATE ON api_keys
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: api_key_usage_logs
-- Lightweight access log per API key call
-- =============================================================================
CREATE TABLE IF NOT EXISTS api_key_usage_logs (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    api_key_id      UUID        NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    endpoint        VARCHAR(500) NOT NULL,
    method          VARCHAR(10)  NOT NULL,
    status_code     INTEGER      NOT NULL,
    response_time_ms INTEGER     NULL,
    ip_address      INET         NULL,
    user_agent      TEXT         NULL,
    tokens_used     INTEGER      NOT NULL DEFAULT 0,
    cost_usd        NUMERIC(10,6) NOT NULL DEFAULT 0,
    error_message   TEXT         NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Monthly partitions
CREATE TABLE api_key_usage_logs_2026_07 PARTITION OF api_key_usage_logs
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');
CREATE TABLE api_key_usage_logs_2026_08 PARTITION OF api_key_usage_logs
    FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');
CREATE TABLE api_key_usage_logs_2026_09 PARTITION OF api_key_usage_logs
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');
CREATE TABLE api_key_usage_logs_future PARTITION OF api_key_usage_logs
    FOR VALUES FROM ('2026-10-01') TO (MAXVALUE);

CREATE INDEX idx_akul_api_key_id  ON api_key_usage_logs (api_key_id, created_at DESC);
CREATE INDEX idx_akul_user_id     ON api_key_usage_logs (user_id, created_at DESC);
CREATE INDEX idx_akul_status_code ON api_key_usage_logs (status_code);

-- =============================================================================
-- Trigger: bump last_used_at and use_count on api_keys when a log entry is created
-- =============================================================================
CREATE OR REPLACE FUNCTION sync_api_key_usage()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE api_keys SET
        last_used_at = NEW.created_at,
        last_used_ip = NEW.ip_address,
        use_count    = use_count + 1,
        updated_at   = NOW()
    WHERE id = NEW.api_key_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_api_key_on_log_insert
    AFTER INSERT ON api_key_usage_logs
    FOR EACH ROW
    EXECUTE FUNCTION sync_api_key_usage();

-- =============================================================================
-- Table: webhook_endpoints
-- User-registered webhooks for event notifications
-- =============================================================================
CREATE TABLE IF NOT EXISTS webhook_endpoints (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    url             TEXT        NOT NULL,
    description     TEXT        NULL,
    secret_hash     TEXT        NOT NULL,           -- HMAC-SHA256 signing secret (hashed for storage)
    events          TEXT[]      NOT NULL DEFAULT '{}',  -- subscribed event types
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    failure_count   INTEGER     NOT NULL DEFAULT 0,
    last_triggered_at TIMESTAMPTZ NULL,
    last_status_code  INTEGER   NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webhooks_user_id    ON webhook_endpoints (user_id);
CREATE INDEX idx_webhooks_is_active  ON webhook_endpoints (is_active);

CREATE TRIGGER set_webhooks_updated_at
    BEFORE UPDATE ON webhook_endpoints
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: webhook_deliveries
-- Log of every webhook delivery attempt
-- =============================================================================
CREATE TABLE IF NOT EXISTS webhook_deliveries (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    webhook_id      UUID        NOT NULL REFERENCES webhook_endpoints(id) ON DELETE CASCADE,
    event_type      VARCHAR(100) NOT NULL,
    payload         JSONB       NOT NULL,
    status_code     INTEGER     NULL,
    response_body   TEXT        NULL,
    attempt         SMALLINT    NOT NULL DEFAULT 1,
    success         BOOLEAN     NOT NULL DEFAULT FALSE,
    next_retry_at   TIMESTAMPTZ NULL,
    delivered_at    TIMESTAMPTZ NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_webhook_deliveries_webhook_id ON webhook_deliveries (webhook_id, created_at DESC);
CREATE INDEX idx_webhook_deliveries_retry      ON webhook_deliveries (next_retry_at)
    WHERE success = FALSE AND next_retry_at IS NOT NULL;

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE api_keys               IS 'API keys for programmatic platform access; only hashed values stored';
COMMENT ON TABLE api_key_usage_logs     IS 'Per-request API key access log, partitioned by month';
COMMENT ON TABLE webhook_endpoints      IS 'User-registered webhook URLs for event push notifications';
COMMENT ON TABLE webhook_deliveries     IS 'Delivery log with retry tracking for every webhook event';
COMMENT ON COLUMN api_keys.key_prefix   IS 'First ~12 chars of the key shown in UI for identification';
COMMENT ON COLUMN api_keys.key_hash     IS 'SHA-256 hash; the plain key is only revealed once at creation';
