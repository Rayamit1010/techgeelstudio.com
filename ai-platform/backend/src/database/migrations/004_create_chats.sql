-- =============================================================================
-- Migration: 004_create_chats.sql
-- Description: Chat sessions, messages, and sharing
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- Enums
CREATE TYPE message_role AS ENUM ('system', 'user', 'assistant', 'tool');
CREATE TYPE chat_visibility AS ENUM ('private', 'shared', 'public');

-- =============================================================================
-- Table: chats
-- =============================================================================
CREATE TABLE IF NOT EXISTS chats (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID            NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title           VARCHAR(500)    NOT NULL DEFAULT 'New Chat',
    model_used      VARCHAR(150)    NOT NULL,       -- e.g. 'gpt-4o', 'claude-3-5-sonnet-20241022'
    provider        VARCHAR(100)    NOT NULL,       -- e.g. 'openai', 'anthropic', 'google'
    system_prompt   TEXT            NULL,
    visibility      chat_visibility NOT NULL DEFAULT 'private',
    message_count   INTEGER         NOT NULL DEFAULT 0,
    total_tokens    INTEGER         NOT NULL DEFAULT 0,
    total_cost_usd  NUMERIC(10,6)   NOT NULL DEFAULT 0,
    pinned          BOOLEAN         NOT NULL DEFAULT FALSE,
    archived        BOOLEAN         NOT NULL DEFAULT FALSE,
    metadata        JSONB           NOT NULL DEFAULT '{}',
    last_message_at TIMESTAMPTZ     NULL,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chats_user_id         ON chats (user_id);
CREATE INDEX idx_chats_model_used      ON chats (model_used);
CREATE INDEX idx_chats_visibility      ON chats (visibility);
CREATE INDEX idx_chats_created_at      ON chats (created_at DESC);
CREATE INDEX idx_chats_last_message_at ON chats (last_message_at DESC);
CREATE INDEX idx_chats_user_active     ON chats (user_id, archived, pinned, last_message_at DESC);

CREATE TRIGGER set_chats_updated_at
    BEFORE UPDATE ON chats
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: messages
-- =============================================================================
CREATE TABLE IF NOT EXISTS messages (
    id              UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id         UUID            NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    role            message_role    NOT NULL,
    content         TEXT            NOT NULL,
    content_type    VARCHAR(50)     NOT NULL DEFAULT 'text',    -- 'text', 'image', 'tool_call', 'tool_result'
    model           VARCHAR(150)    NULL,           -- the model that produced this assistant message
    provider        VARCHAR(100)    NULL,
    prompt_tokens   INTEGER         NOT NULL DEFAULT 0,
    completion_tokens INTEGER       NOT NULL DEFAULT 0,
    tokens_used     INTEGER         GENERATED ALWAYS AS (prompt_tokens + completion_tokens) STORED,
    cost_usd        NUMERIC(10,6)   NOT NULL DEFAULT 0,
    finish_reason   VARCHAR(50)     NULL,           -- 'stop', 'length', 'tool_calls', 'content_filter'
    tool_calls      JSONB           NULL,           -- structured tool call data for 'tool_call' type
    tool_call_id    VARCHAR(255)    NULL,           -- links tool_result back to its tool_call
    attachments     JSONB           NOT NULL DEFAULT '[]',  -- file refs, image URLs, etc.
    latency_ms      INTEGER         NULL,           -- time to first token in ms
    is_deleted      BOOLEAN         NOT NULL DEFAULT FALSE,
    metadata        JSONB           NOT NULL DEFAULT '{}',
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_chat_id    ON messages (chat_id);
CREATE INDEX idx_messages_role       ON messages (role);
CREATE INDEX idx_messages_created_at ON messages (chat_id, created_at ASC);
CREATE INDEX idx_messages_model      ON messages (model) WHERE model IS NOT NULL;

-- Full-text search index on message content
CREATE INDEX idx_messages_content_fts ON messages
    USING GIN (to_tsvector('english', content))
    WHERE is_deleted = FALSE;

-- =============================================================================
-- Table: chat_folders
-- =============================================================================
CREATE TABLE IF NOT EXISTS chat_folders (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(255) NOT NULL,
    color       VARCHAR(20)  NULL,      -- hex color for UI
    sort_order  INTEGER      NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chat_folders_user_id ON chat_folders (user_id);

CREATE TRIGGER set_chat_folders_updated_at
    BEFORE UPDATE ON chat_folders
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: chat_folder_items  (junction: folder <-> chat)
-- =============================================================================
CREATE TABLE IF NOT EXISTS chat_folder_items (
    folder_id   UUID        NOT NULL REFERENCES chat_folders(id) ON DELETE CASCADE,
    chat_id     UUID        NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    added_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (folder_id, chat_id)
);

CREATE INDEX idx_chat_folder_items_chat_id ON chat_folder_items (chat_id);

-- =============================================================================
-- Table: chat_shares
-- =============================================================================
CREATE TABLE IF NOT EXISTS chat_shares (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id         UUID        NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    owner_id        UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    share_token     VARCHAR(64) NOT NULL UNIQUE,    -- URL-safe random token
    expires_at      TIMESTAMPTZ NULL,
    is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
    allow_fork      BOOLEAN     NOT NULL DEFAULT FALSE, -- let viewers clone this chat
    view_count      INTEGER     NOT NULL DEFAULT 0,
    last_viewed_at  TIMESTAMPTZ NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chat_shares_chat_id     ON chat_shares (chat_id);
CREATE INDEX idx_chat_shares_owner_id    ON chat_shares (owner_id);
CREATE INDEX idx_chat_shares_share_token ON chat_shares (share_token);

-- =============================================================================
-- Table: message_feedback
-- User thumbs-up / thumbs-down + optional text on any assistant message
-- =============================================================================
CREATE TABLE IF NOT EXISTS message_feedback (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id  UUID        NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating      SMALLINT    NOT NULL CHECK (rating IN (-1, 1)),  -- -1 = bad, 1 = good
    comment     TEXT        NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (message_id, user_id)
);

CREATE INDEX idx_message_feedback_message_id ON message_feedback (message_id);

-- =============================================================================
-- Trigger: keep chats.message_count, total_tokens, total_cost_usd, last_message_at in sync
-- =============================================================================
CREATE OR REPLACE FUNCTION sync_chat_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NOT NEW.is_deleted THEN
        UPDATE chats SET
            message_count   = message_count + 1,
            total_tokens    = total_tokens + NEW.tokens_used,
            total_cost_usd  = total_cost_usd + NEW.cost_usd,
            last_message_at = NEW.created_at,
            updated_at      = NOW()
        WHERE id = NEW.chat_id;
    ELSIF TG_OP = 'UPDATE' THEN
        -- If message is soft-deleted, adjust the counters
        IF OLD.is_deleted = FALSE AND NEW.is_deleted = TRUE THEN
            UPDATE chats SET
                message_count  = GREATEST(0, message_count - 1),
                total_tokens   = GREATEST(0, total_tokens - OLD.tokens_used),
                total_cost_usd = GREATEST(0, total_cost_usd - OLD.cost_usd),
                updated_at     = NOW()
            WHERE id = OLD.chat_id;
        END IF;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_chat_stats_on_message
    AFTER INSERT OR UPDATE ON messages
    FOR EACH ROW
    EXECUTE FUNCTION sync_chat_stats();

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE chats              IS 'AI chat sessions per user';
COMMENT ON TABLE messages           IS 'Individual turns within a chat; all roles stored here';
COMMENT ON TABLE chat_folders       IS 'User-created folders to organize chats';
COMMENT ON TABLE chat_shares        IS 'Public/link-shared chat snapshots with optional expiry';
COMMENT ON TABLE message_feedback   IS 'Thumbs-up/down ratings users apply to assistant messages';
COMMENT ON COLUMN messages.tokens_used IS 'Computed column: prompt_tokens + completion_tokens';
