-- Run once on a database created before Proof (v2).
ALTER TABLE users ADD COLUMN goal TEXT;
ALTER TABLE users ADD COLUMN theme TEXT;
CREATE TABLE IF NOT EXISTS friends (
  a INTEGER NOT NULL,              -- smaller user id
  b INTEGER NOT NULL,
  status TEXT NOT NULL,            -- pending | friends
  requester INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (a, b)
);
CREATE INDEX IF NOT EXISTS friends_b ON friends(b);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  respects INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS posts_user ON posts(user_id, id);
CREATE TABLE IF NOT EXISTS respects (
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE TABLE IF NOT EXISTS ai_usage (
  user_id INTEGER NOT NULL,        -- 0 = everyone (daily cap)
  day TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
CREATE TABLE IF NOT EXISTS ip_usage (
  ip TEXT NOT NULL,                -- salted daily hash, never the raw address
  day TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip, day)
);
