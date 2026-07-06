-- =============================================================================
-- Migration: 003_create_subscriptions.sql
-- Description: Subscription plans, user subscriptions, credits, and billing
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- Enums
CREATE TYPE plan_tier AS ENUM ('free', 'starter', 'pro', 'enterprise');
CREATE TYPE subscription_status AS ENUM ('active', 'trialing', 'past_due', 'canceled', 'paused', 'expired');
CREATE TYPE billing_interval AS ENUM ('monthly', 'yearly', 'one_time');
CREATE TYPE transaction_status AS ENUM ('pending', 'succeeded', 'failed', 'refunded', 'disputed');
CREATE TYPE transaction_type AS ENUM ('subscription', 'credit_purchase', 'refund', 'adjustment');

-- =============================================================================
-- Table: plans
-- =============================================================================
CREATE TABLE IF NOT EXISTS plans (
    id                  UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
    tier                plan_tier       NOT NULL UNIQUE,
    name                VARCHAR(100)    NOT NULL,           -- 'Free', 'Starter', etc.
    slug                VARCHAR(100)    NOT NULL UNIQUE,
    description         TEXT            NULL,
    price_monthly_usd   NUMERIC(10,2)   NOT NULL DEFAULT 0,
    price_yearly_usd    NUMERIC(10,2)   NOT NULL DEFAULT 0,
    credits_per_month   INTEGER         NULL,               -- NULL = unlimited
    max_chats_per_day   INTEGER         NULL,               -- NULL = unlimited
    max_images_per_day  INTEGER         NULL,
    max_videos_per_day  INTEGER         NULL,
    max_api_keys        INTEGER         NOT NULL DEFAULT 0,
    allowed_models      TEXT[]          NOT NULL DEFAULT '{}',
    features            JSONB           NOT NULL DEFAULT '{}',
    is_active           BOOLEAN         NOT NULL DEFAULT TRUE,
    sort_order          INTEGER         NOT NULL DEFAULT 0,
    stripe_price_id_monthly  VARCHAR(255) NULL,
    stripe_price_id_yearly   VARCHAR(255) NULL,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_plans_tier       ON plans (tier);
CREATE INDEX idx_plans_is_active  ON plans (is_active);

CREATE TRIGGER set_plans_updated_at
    BEFORE UPDATE ON plans
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: subscriptions
-- =============================================================================
CREATE TABLE IF NOT EXISTS subscriptions (
    id                      UUID                PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID                NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id                 UUID                NOT NULL REFERENCES plans(id),
    status                  subscription_status NOT NULL DEFAULT 'active',
    billing_interval        billing_interval    NOT NULL DEFAULT 'monthly',
    current_period_start    TIMESTAMPTZ         NOT NULL,
    current_period_end      TIMESTAMPTZ         NOT NULL,
    trial_start             TIMESTAMPTZ         NULL,
    trial_end               TIMESTAMPTZ         NULL,
    canceled_at             TIMESTAMPTZ         NULL,
    cancel_at_period_end    BOOLEAN             NOT NULL DEFAULT FALSE,
    stripe_subscription_id  VARCHAR(255)        NULL UNIQUE,
    stripe_customer_id      VARCHAR(255)        NULL,
    metadata                JSONB               NOT NULL DEFAULT '{}',
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id   ON subscriptions (user_id);
CREATE INDEX idx_subscriptions_plan_id   ON subscriptions (plan_id);
CREATE INDEX idx_subscriptions_status    ON subscriptions (status);
CREATE INDEX idx_subscriptions_period_end ON subscriptions (current_period_end);
CREATE INDEX idx_subscriptions_stripe_id  ON subscriptions (stripe_subscription_id) WHERE stripe_subscription_id IS NOT NULL;

CREATE TRIGGER set_subscriptions_updated_at
    BEFORE UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: credits
-- Tracks the credit balance ledger per user per billing period
-- =============================================================================
CREATE TABLE IF NOT EXISTS credits (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    period_start    TIMESTAMPTZ NOT NULL,
    period_end      TIMESTAMPTZ NOT NULL,
    total_credits   INTEGER     NOT NULL DEFAULT 0,   -- allocated at period start
    used_credits    INTEGER     NOT NULL DEFAULT 0,
    bonus_credits   INTEGER     NOT NULL DEFAULT 0,   -- one-time top-ups, referrals, etc.
    expires_at      TIMESTAMPTZ NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_credits_used_lte_total_plus_bonus
        CHECK (used_credits <= total_credits + bonus_credits),
    CONSTRAINT chk_credits_non_negative
        CHECK (used_credits >= 0 AND total_credits >= 0 AND bonus_credits >= 0)
);

CREATE INDEX idx_credits_user_id    ON credits (user_id);
CREATE INDEX idx_credits_period_end ON credits (period_end);

CREATE TRIGGER set_credits_updated_at
    BEFORE UPDATE ON credits
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: credit_transactions
-- Immutable ledger entries (append-only) for every credit change
-- =============================================================================
CREATE TABLE IF NOT EXISTS credit_transactions (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    credits_id      UUID        NULL REFERENCES credits(id) ON DELETE SET NULL,
    delta           INTEGER     NOT NULL,                -- positive = gain, negative = spend
    balance_after   INTEGER     NOT NULL,
    reason          VARCHAR(255) NOT NULL,               -- 'monthly_allocation', 'ai_usage', 'purchase', 'refund'
    reference_id    UUID        NULL,                    -- FK to usage log, transaction, etc.
    reference_type  VARCHAR(100) NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_credit_tx_user_id    ON credit_transactions (user_id);
CREATE INDEX idx_credit_tx_created_at ON credit_transactions (created_at DESC);

-- =============================================================================
-- Table: transactions
-- Financial/payment transaction records
-- =============================================================================
CREATE TABLE IF NOT EXISTS transactions (
    id                      UUID                PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID                NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subscription_id         UUID                NULL REFERENCES subscriptions(id) ON DELETE SET NULL,
    type                    transaction_type    NOT NULL,
    status                  transaction_status  NOT NULL DEFAULT 'pending',
    amount_usd              NUMERIC(10,2)       NOT NULL,
    currency                CHAR(3)             NOT NULL DEFAULT 'USD',
    description             TEXT                NULL,
    stripe_payment_intent_id VARCHAR(255)       NULL UNIQUE,
    stripe_invoice_id        VARCHAR(255)       NULL,
    stripe_charge_id         VARCHAR(255)       NULL,
    payment_method          VARCHAR(100)        NULL,   -- 'card', 'paypal', etc.
    metadata                JSONB               NOT NULL DEFAULT '{}',
    failed_reason           TEXT                NULL,
    refunded_at             TIMESTAMPTZ         NULL,
    refunded_amount_usd     NUMERIC(10,2)       NULL,
    created_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ         NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_user_id       ON transactions (user_id);
CREATE INDEX idx_transactions_subscription  ON transactions (subscription_id);
CREATE INDEX idx_transactions_status        ON transactions (status);
CREATE INDEX idx_transactions_created_at    ON transactions (created_at DESC);
CREATE INDEX idx_transactions_stripe_pi     ON transactions (stripe_payment_intent_id) WHERE stripe_payment_intent_id IS NOT NULL;

CREATE TRIGGER set_transactions_updated_at
    BEFORE UPDATE ON transactions
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- View: v_user_current_subscription
-- =============================================================================
CREATE OR REPLACE VIEW v_user_current_subscription AS
SELECT DISTINCT ON (s.user_id)
    s.user_id,
    s.id            AS subscription_id,
    s.plan_id,
    p.tier          AS plan_tier,
    p.name          AS plan_name,
    p.credits_per_month,
    s.status,
    s.billing_interval,
    s.current_period_start,
    s.current_period_end,
    s.cancel_at_period_end
FROM subscriptions s
JOIN plans p ON p.id = s.plan_id
WHERE s.status IN ('active', 'trialing')
ORDER BY s.user_id, s.created_at DESC;

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE plans              IS 'Available subscription tiers with pricing and feature limits';
COMMENT ON TABLE subscriptions      IS 'User subscription records, linked to Stripe';
COMMENT ON TABLE credits            IS 'Per-period credit allocation and consumption per user';
COMMENT ON TABLE credit_transactions IS 'Immutable append-only ledger of every credit change';
COMMENT ON TABLE transactions       IS 'Payment and financial transaction history';
