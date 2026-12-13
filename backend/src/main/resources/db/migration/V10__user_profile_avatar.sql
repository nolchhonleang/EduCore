-- Self-service profile: avatar metadata on users
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS avatar_key VARCHAR(512),
    ADD COLUMN IF NOT EXISTS avatar_content_type VARCHAR(100),
    ADD COLUMN IF NOT EXISTS avatar_updated_at TIMESTAMPTZ;
