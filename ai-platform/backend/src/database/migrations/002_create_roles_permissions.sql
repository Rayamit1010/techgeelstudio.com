-- =============================================================================
-- Migration: 002_create_roles_permissions.sql
-- Description: RBAC — roles, permissions, and junction tables
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- =============================================================================
-- Table: roles
-- =============================================================================
CREATE TABLE IF NOT EXISTS roles (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(100) NOT NULL UNIQUE,   -- e.g. 'admin', 'moderator', 'user'
    display_name VARCHAR(255) NOT NULL,
    description TEXT        NULL,
    is_system   BOOLEAN     NOT NULL DEFAULT FALSE,  -- system roles cannot be deleted
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_roles_name ON roles (name);

CREATE TRIGGER set_roles_updated_at
    BEFORE UPDATE ON roles
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: permissions
-- =============================================================================
CREATE TABLE IF NOT EXISTS permissions (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    name        VARCHAR(255) NOT NULL UNIQUE,   -- e.g. 'chats:read', 'chats:write'
    display_name VARCHAR(255) NOT NULL,
    resource    VARCHAR(100) NOT NULL,          -- e.g. 'chats', 'users', 'billing'
    action      VARCHAR(100) NOT NULL,          -- e.g. 'read', 'write', 'delete', 'admin'
    description TEXT        NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_permissions_resource ON permissions (resource);
CREATE INDEX idx_permissions_action   ON permissions (action);
CREATE UNIQUE INDEX idx_permissions_resource_action ON permissions (resource, action);

-- =============================================================================
-- Table: role_permissions  (junction)
-- =============================================================================
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id         UUID        NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id   UUID        NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    granted_by      UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    PRIMARY KEY (role_id, permission_id)
);

CREATE INDEX idx_role_permissions_permission_id ON role_permissions (permission_id);

-- =============================================================================
-- Table: user_roles  (junction — a user may hold multiple roles)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_roles (
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id     UUID        NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    expires_at  TIMESTAMPTZ NULL,               -- NULL = never expires
    PRIMARY KEY (user_id, role_id)
);

CREATE INDEX idx_user_roles_role_id    ON user_roles (role_id);
CREATE INDEX idx_user_roles_expires_at ON user_roles (expires_at) WHERE expires_at IS NOT NULL;

-- =============================================================================
-- Table: user_permissions  (direct permission overrides — bypass role)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_permissions (
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    permission_id   UUID        NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    is_granted      BOOLEAN     NOT NULL DEFAULT TRUE,   -- FALSE = explicit denial
    assigned_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by     UUID        NULL REFERENCES users(id) ON DELETE SET NULL,
    expires_at      TIMESTAMPTZ NULL,
    PRIMARY KEY (user_id, permission_id)
);

CREATE INDEX idx_user_permissions_permission_id ON user_permissions (permission_id);

-- =============================================================================
-- View: v_user_effective_permissions
-- Resolves all permissions a user has via roles + direct grants, minus denials
-- =============================================================================
CREATE OR REPLACE VIEW v_user_effective_permissions AS
SELECT DISTINCT
    u.id        AS user_id,
    p.name      AS permission,
    p.resource,
    p.action,
    'role'      AS source
FROM users u
JOIN user_roles   ur ON ur.user_id = u.id
    AND (ur.expires_at IS NULL OR ur.expires_at > NOW())
JOIN role_permissions rp ON rp.role_id = ur.role_id
JOIN permissions p ON p.id = rp.permission_id

UNION

SELECT
    u.id        AS user_id,
    p.name      AS permission,
    p.resource,
    p.action,
    'direct'    AS source
FROM users u
JOIN user_permissions up ON up.user_id = u.id
    AND up.is_granted = TRUE
    AND (up.expires_at IS NULL OR up.expires_at > NOW())
JOIN permissions p ON p.id = up.permission_id

EXCEPT

-- Remove explicitly denied direct permissions
SELECT
    u.id,
    p.name,
    p.resource,
    p.action,
    'role'
FROM users u
JOIN user_permissions up ON up.user_id = u.id
    AND up.is_granted = FALSE
    AND (up.expires_at IS NULL OR up.expires_at > NOW())
JOIN permissions p ON p.id = up.permission_id;

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE roles              IS 'Named permission groups (RBAC roles)';
COMMENT ON TABLE permissions        IS 'Fine-grained permission tokens (resource:action)';
COMMENT ON TABLE role_permissions   IS 'Which permissions belong to each role';
COMMENT ON TABLE user_roles         IS 'Which roles are assigned to each user';
COMMENT ON TABLE user_permissions   IS 'Direct permission grants or denials per user';
COMMENT ON VIEW  v_user_effective_permissions IS 'Computed effective permissions per user after role expansion and overrides';
