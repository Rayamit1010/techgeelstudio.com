-- =============================================================================
-- Migration: 009_create_audit_logs.sql
-- Description: Immutable audit trail for all significant platform actions
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- =============================================================================
-- Table: audit_logs
-- Append-only; never UPDATE or DELETE rows.
-- =============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NULL REFERENCES users(id) ON DELETE SET NULL, -- NULL = system action
    actor_id        UUID        NULL REFERENCES users(id) ON DELETE SET NULL, -- the admin/agent acting on behalf
    action          VARCHAR(255) NOT NULL,       -- verb, e.g. 'user.login', 'chat.delete', 'billing.subscription.upgrade'
    resource        VARCHAR(100) NULL,           -- resource type, e.g. 'user', 'chat', 'api_key'
    resource_id     UUID        NULL,            -- PK of the affected row
    old_values      JSONB       NULL,            -- snapshot before change
    new_values      JSONB       NULL,            -- snapshot after change
    details         JSONB       NOT NULL DEFAULT '{}',  -- extra context (plan names, amounts, etc.)
    result          VARCHAR(20)  NOT NULL DEFAULT 'success', -- 'success', 'failure', 'blocked'
    error_message   TEXT        NULL,
    ip_address      INET        NULL,
    user_agent      TEXT        NULL,
    session_id      TEXT        NULL,            -- JWT jti or session token prefix
    request_id      VARCHAR(100) NULL,           -- HTTP request correlation ID
    country_code    CHAR(2)     NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Monthly partitions
CREATE TABLE audit_logs_2026_07 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');
CREATE TABLE audit_logs_2026_08 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');
CREATE TABLE audit_logs_2026_09 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');
CREATE TABLE audit_logs_2026_10 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');
CREATE TABLE audit_logs_2026_11 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE audit_logs_2026_12 PARTITION OF audit_logs
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
CREATE TABLE audit_logs_future PARTITION OF audit_logs
    FOR VALUES FROM ('2027-01-01') TO (MAXVALUE);

-- Indexes
CREATE INDEX idx_audit_user_id      ON audit_logs (user_id, created_at DESC);
CREATE INDEX idx_audit_actor_id     ON audit_logs (actor_id) WHERE actor_id IS NOT NULL;
CREATE INDEX idx_audit_action       ON audit_logs (action);
CREATE INDEX idx_audit_resource     ON audit_logs (resource, resource_id);
CREATE INDEX idx_audit_created_at   ON audit_logs (created_at DESC);
CREATE INDEX idx_audit_result       ON audit_logs (result);
CREATE INDEX idx_audit_ip           ON audit_logs (ip_address);

-- GIN index for flexible JSONB queries on details
CREATE INDEX idx_audit_details_gin  ON audit_logs USING GIN (details);

-- =============================================================================
-- Table: security_events
-- High-priority subset of audit log focused on security incidents
-- =============================================================================
CREATE TABLE IF NOT EXISTS security_events (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    audit_log_id    UUID        NULL,            -- references audit_logs.id (cross-partition safe via id)
    user_id         UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    event_type      VARCHAR(100) NOT NULL,       -- 'failed_login', 'suspicious_ip', 'rate_limit_hit', etc.
    severity        VARCHAR(20)  NOT NULL DEFAULT 'low', -- 'low', 'medium', 'high', 'critical'
    description     TEXT        NOT NULL,
    ip_address      INET        NULL,
    user_agent      TEXT        NULL,
    details         JSONB       NOT NULL DEFAULT '{}',
    resolved        BOOLEAN     NOT NULL DEFAULT FALSE,
    resolved_by     UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    resolved_at     TIMESTAMPTZ NULL,
    resolution_note TEXT        NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sec_events_user_id    ON security_events (user_id);
CREATE INDEX idx_sec_events_type       ON security_events (event_type);
CREATE INDEX idx_sec_events_severity   ON security_events (severity);
CREATE INDEX idx_sec_events_resolved   ON security_events (resolved);
CREATE INDEX idx_sec_events_created_at ON security_events (created_at DESC);
CREATE INDEX idx_sec_events_ip         ON security_events (ip_address);

-- =============================================================================
-- Table: rate_limit_violations
-- Records when a user or IP exceeds rate limits
-- =============================================================================
CREATE TABLE IF NOT EXISTS rate_limit_violations (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NULL REFERENCES users(id) ON DELETE CASCADE,
    api_key_id      UUID        NULL REFERENCES api_keys(id) ON DELETE CASCADE,
    ip_address      INET        NOT NULL,
    endpoint        VARCHAR(500) NOT NULL,
    limit_type      VARCHAR(100) NOT NULL,   -- 'rpm', 'rpd', 'tokens_per_min', 'credits'
    limit_value     INTEGER     NOT NULL,
    actual_value    INTEGER     NOT NULL,
    blocked         BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rate_violations_user_id    ON rate_limit_violations (user_id);
CREATE INDEX idx_rate_violations_ip         ON rate_limit_violations (ip_address);
CREATE INDEX idx_rate_violations_created_at ON rate_limit_violations (created_at DESC);

-- =============================================================================
-- Prevent DELETE and UPDATE on audit_logs (immutability enforcement)
-- =============================================================================
CREATE OR REPLACE RULE audit_logs_no_delete AS
    ON DELETE TO audit_logs DO INSTEAD NOTHING;

CREATE OR REPLACE RULE audit_logs_no_update AS
    ON UPDATE TO audit_logs DO INSTEAD NOTHING;

-- =============================================================================
-- Helper function: append_audit_log
-- Call from application code to insert audit entries safely
-- =============================================================================
CREATE OR REPLACE FUNCTION append_audit_log(
    p_user_id       UUID,
    p_actor_id      UUID,
    p_action        VARCHAR,
    p_resource      VARCHAR,
    p_resource_id   UUID,
    p_old_values    JSONB,
    p_new_values    JSONB,
    p_details       JSONB,
    p_result        VARCHAR,
    p_ip_address    INET,
    p_user_agent    TEXT,
    p_request_id    VARCHAR DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    v_id UUID;
BEGIN
    INSERT INTO audit_logs (
        user_id, actor_id, action, resource, resource_id,
        old_values, new_values, details, result,
        ip_address, user_agent, request_id
    ) VALUES (
        p_user_id, p_actor_id, p_action, p_resource, p_resource_id,
        p_old_values, p_new_values, p_details, p_result,
        p_ip_address, p_user_agent, p_request_id
    ) RETURNING id INTO v_id;
    RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE audit_logs             IS 'Immutable append-only audit trail; range-partitioned by month';
COMMENT ON TABLE security_events        IS 'Elevated-severity security incidents extracted from the audit stream';
COMMENT ON TABLE rate_limit_violations  IS 'Records of rate limit breaches per user/IP/endpoint';
COMMENT ON FUNCTION append_audit_log    IS 'Safe helper for inserting audit log entries from application code';
COMMENT ON COLUMN audit_logs.actor_id   IS 'Set when an admin acts on behalf of another user; equals user_id for self-actions';
COMMENT ON COLUMN audit_logs.old_values IS 'JSON snapshot of fields before the change (omit for create actions)';
COMMENT ON COLUMN audit_logs.new_values IS 'JSON snapshot of fields after the change (omit for delete actions)';
