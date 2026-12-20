CREATE TABLE IF NOT EXISTS links (
  slug TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('url', 'file')),
  mode TEXT NOT NULL CHECK (mode IN ('open', 'download', 'flipbook', 'html')),
  target_url TEXT,
  original_url TEXT,
  kv_key TEXT,
  filename TEXT,
  content_type TEXT,
  file_size INTEGER,
  title TEXT,
  clicks INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  expires_at INTEGER,
  password_hash TEXT,
  mask_url INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT PRIMARY KEY,
  failed_count INTEGER NOT NULL DEFAULT 0,
  first_failed_at INTEGER NOT NULL,
  locked_until INTEGER
);

CREATE INDEX IF NOT EXISTS idx_links_created_at ON links (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_links_expires_at ON links (expires_at);
