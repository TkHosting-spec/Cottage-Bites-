-- Proof (Millionaire Habits OS) app database (Cloudflare D1)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  pass_hash TEXT NOT NULL,
  salt TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  league INTEGER NOT NULL DEFAULT 0,
  league_week TEXT,               -- last week promotions were settled for
  pro_until INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  integrity INTEGER NOT NULL DEFAULT 0,
  today_json TEXT,                -- shared with an accountability partner (Pro)
  partner_id INTEGER,
  invite_code TEXT,
  banned INTEGER NOT NULL DEFAULT 0,
  admin INTEGER NOT NULL DEFAULT 0,
  goal TEXT,
  theme TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS cohorts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week TEXT NOT NULL,
  league INTEGER NOT NULL,
  size INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS cohorts_open ON cohorts(week, league, size);
CREATE TABLE IF NOT EXISTS scores (
  user_id INTEGER NOT NULL,
  week TEXT NOT NULL,
  cohort_id INTEGER NOT NULL,
  league INTEGER NOT NULL,
  stars INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, week)
);
CREATE INDEX IF NOT EXISTS scores_cohort ON scores(cohort_id, stars DESC);
CREATE INDEX IF NOT EXISTS scores_league ON scores(week, league, stars DESC);
CREATE TABLE IF NOT EXISTS sync (
  user_id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
  room TEXT NOT NULL,
  msg_id TEXT NOT NULL,
  reporter_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (room, msg_id, reporter_id)
);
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
CREATE TABLE IF NOT EXISTS figure_requests (
  user_id INTEGER NOT NULL,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',   -- pending | approved | declined
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, slug)
);
CREATE INDEX IF NOT EXISTS figure_requests_slug ON figure_requests(slug, status);
CREATE TABLE IF NOT EXISTS figures (
  slug TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  known TEXT NOT NULL,
  cats TEXT NOT NULL DEFAULT '[]',
  added_at INTEGER NOT NULL
);
