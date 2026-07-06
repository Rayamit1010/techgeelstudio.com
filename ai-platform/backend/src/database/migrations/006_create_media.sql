-- =============================================================================
-- Migration: 006_create_media.sql
-- Description: AI-generated images and videos
-- Created: 2026-07-06
-- Depends on: 001_create_users.sql
-- =============================================================================

-- Enums
CREATE TYPE image_style AS ENUM (
    'photorealistic',
    'digital_art',
    'oil_painting',
    'watercolor',
    'sketch',
    'anime',
    'pixel_art',
    '3d_render',
    'cinematic',
    'abstract',
    'minimalist',
    'none'
);

CREATE TYPE media_status AS ENUM ('pending', 'processing', 'completed', 'failed', 'expired');

CREATE TYPE video_type AS ENUM (
    'text_to_video',
    'image_to_video',
    'video_to_video'
);

-- =============================================================================
-- Table: generated_images
-- =============================================================================
CREATE TABLE IF NOT EXISTS generated_images (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prompt          TEXT        NOT NULL,
    negative_prompt TEXT        NULL,
    style           image_style NOT NULL DEFAULT 'none',
    url             TEXT        NULL,           -- primary storage URL (CDN/S3)
    thumbnail_url   TEXT        NULL,
    width           INTEGER     NOT NULL,
    height          INTEGER     NOT NULL,
    model           VARCHAR(150) NOT NULL,      -- e.g. 'dall-e-3', 'stable-diffusion-3', 'flux-pro'
    provider        VARCHAR(100) NOT NULL,
    quality         VARCHAR(50)  NULL,          -- e.g. 'hd', 'standard'
    steps           INTEGER      NULL,
    guidance_scale  NUMERIC(5,2) NULL,
    seed            BIGINT       NULL,
    cost_usd        NUMERIC(10,6) NOT NULL DEFAULT 0,
    credits_charged INTEGER      NOT NULL DEFAULT 0,
    status          media_status NOT NULL DEFAULT 'completed',
    is_public       BOOLEAN      NOT NULL DEFAULT FALSE,
    is_favorite     BOOLEAN      NOT NULL DEFAULT FALSE,
    storage_key     TEXT         NULL,          -- S3/R2 object key for managed deletion
    file_size_bytes INTEGER      NULL,
    mime_type       VARCHAR(100) NOT NULL DEFAULT 'image/png',
    tags            TEXT[]       NOT NULL DEFAULT '{}',
    metadata        JSONB        NOT NULL DEFAULT '{}',
    expires_at      TIMESTAMPTZ  NULL,          -- NULL = permanent
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_gen_images_user_id     ON generated_images (user_id);
CREATE INDEX idx_gen_images_model       ON generated_images (model);
CREATE INDEX idx_gen_images_status      ON generated_images (status);
CREATE INDEX idx_gen_images_created_at  ON generated_images (created_at DESC);
CREATE INDEX idx_gen_images_is_public   ON generated_images (is_public) WHERE is_public = TRUE;
CREATE INDEX idx_gen_images_user_gallery ON generated_images (user_id, is_favorite, created_at DESC);

-- Full-text search on prompt
CREATE INDEX idx_gen_images_prompt_fts ON generated_images
    USING GIN (to_tsvector('english', prompt));

-- =============================================================================
-- Table: image_variations
-- Tracks variation chains (original -> variation -> variation)
-- =============================================================================
CREATE TABLE IF NOT EXISTS image_variations (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_image_id UUID        NOT NULL REFERENCES generated_images(id) ON DELETE CASCADE,
    result_image_id UUID        NOT NULL REFERENCES generated_images(id) ON DELETE CASCADE,
    variation_type  VARCHAR(50) NOT NULL,   -- 'variation', 'edit', 'upscale', 'inpaint'
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (source_image_id, result_image_id)
);

CREATE INDEX idx_image_variations_source ON image_variations (source_image_id);
CREATE INDEX idx_image_variations_result ON image_variations (result_image_id);

-- =============================================================================
-- Table: generated_videos
-- =============================================================================
CREATE TABLE IF NOT EXISTS generated_videos (
    id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prompt          TEXT        NOT NULL,
    type            video_type  NOT NULL DEFAULT 'text_to_video',
    source_image_url TEXT       NULL,   -- for image_to_video
    url             TEXT        NULL,
    thumbnail_url   TEXT        NULL,
    duration_sec    NUMERIC(8,2) NULL,
    fps             INTEGER      NULL,
    width           INTEGER      NULL,
    height          INTEGER      NULL,
    model           VARCHAR(150) NOT NULL,
    provider        VARCHAR(100) NOT NULL,
    cost_usd        NUMERIC(10,6) NOT NULL DEFAULT 0,
    credits_charged INTEGER      NOT NULL DEFAULT 0,
    status          media_status NOT NULL DEFAULT 'pending',
    provider_job_id VARCHAR(255) NULL,       -- async job ID from the provider
    is_public       BOOLEAN      NOT NULL DEFAULT FALSE,
    is_favorite     BOOLEAN      NOT NULL DEFAULT FALSE,
    storage_key     TEXT         NULL,
    file_size_bytes BIGINT       NULL,
    mime_type       VARCHAR(100) NOT NULL DEFAULT 'video/mp4',
    tags            TEXT[]       NOT NULL DEFAULT '{}',
    metadata        JSONB        NOT NULL DEFAULT '{}',
    error_message   TEXT         NULL,
    expires_at      TIMESTAMPTZ  NULL,
    processing_started_at TIMESTAMPTZ NULL,
    processing_ended_at   TIMESTAMPTZ NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_gen_videos_user_id     ON generated_videos (user_id);
CREATE INDEX idx_gen_videos_model       ON generated_videos (model);
CREATE INDEX idx_gen_videos_status      ON generated_videos (status);
CREATE INDEX idx_gen_videos_created_at  ON generated_videos (created_at DESC);
CREATE INDEX idx_gen_videos_provider_job ON generated_videos (provider_job_id) WHERE provider_job_id IS NOT NULL;

CREATE TRIGGER set_gen_videos_updated_at
    BEFORE UPDATE ON generated_videos
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: media_collections
-- User-created albums / collections
-- =============================================================================
CREATE TABLE IF NOT EXISTS media_collections (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name        VARCHAR(255) NOT NULL,
    description TEXT         NULL,
    cover_image_id UUID     NULL REFERENCES generated_images(id) ON DELETE SET NULL,
    is_public   BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_collections_user_id ON media_collections (user_id);

CREATE TRIGGER set_media_collections_updated_at
    BEFORE UPDATE ON media_collections
    FOR EACH ROW
    EXECUTE FUNCTION trigger_set_updated_at();

-- =============================================================================
-- Table: media_collection_items  (junction)
-- =============================================================================
CREATE TABLE IF NOT EXISTS media_collection_items (
    collection_id   UUID        NOT NULL REFERENCES media_collections(id) ON DELETE CASCADE,
    image_id        UUID        NULL REFERENCES generated_images(id) ON DELETE CASCADE,
    video_id        UUID        NULL REFERENCES generated_videos(id) ON DELETE CASCADE,
    sort_order      INTEGER     NOT NULL DEFAULT 0,
    added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_media_item_type CHECK (
        (image_id IS NOT NULL AND video_id IS NULL) OR
        (image_id IS NULL AND video_id IS NOT NULL)
    )
);

CREATE INDEX idx_media_collection_items_col  ON media_collection_items (collection_id);
CREATE INDEX idx_media_collection_items_img  ON media_collection_items (image_id) WHERE image_id IS NOT NULL;
CREATE INDEX idx_media_collection_items_vid  ON media_collection_items (video_id) WHERE video_id IS NOT NULL;

-- =============================================================================
-- Comments
-- =============================================================================
COMMENT ON TABLE generated_images       IS 'AI-generated images with prompt, model, cost, and storage details';
COMMENT ON TABLE image_variations       IS 'Lineage graph linking source images to their variations/edits';
COMMENT ON TABLE generated_videos       IS 'AI-generated videos; status tracks async provider jobs';
COMMENT ON TABLE media_collections      IS 'User-curated albums grouping images and/or videos';
COMMENT ON COLUMN generated_videos.provider_job_id IS 'Async job ID returned by provider; poll until status = completed or failed';
