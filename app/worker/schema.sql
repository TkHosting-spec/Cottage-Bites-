-- Proof (Millionaire Habits OS) app database (Cloudflare D1)
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  username_changed_at INTEGER NOT NULL DEFAULT 0,
  avatar TEXT,
  email TEXT,                     -- lowercased; unique (index below)
  full_name TEXT,
  email_verified INTEGER NOT NULL DEFAULT 0,
  pass_changed_at INTEGER NOT NULL DEFAULT 0,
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
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL DEFAULT 0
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
CREATE TABLE IF NOT EXISTS challenge_done (
  user_id INTEGER NOT NULL,
  day TEXT NOT NULL,               -- UTC date, the same challenge for everyone
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);
CREATE INDEX IF NOT EXISTS challenge_day ON challenge_done(day);

CREATE UNIQUE INDEX IF NOT EXISTS users_email ON users(email);
ALTER TABLE users ADD COLUMN google_sub TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS users_google ON users(google_sub);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS auth_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  kind TEXT NOT NULL,            -- verify | reset
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_tokens_user ON auth_tokens(user_id, kind);
CREATE TABLE IF NOT EXISTS auth_limits (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);
ALTER TABLE users ADD COLUMN bio TEXT;
ALTER TABLE users ADD COLUMN show_goal INTEGER NOT NULL DEFAULT 1;
ALTER TABLE respects ADD COLUMN created_at INTEGER;
CREATE TABLE IF NOT EXISTS dm_threads (
  room TEXT PRIMARY KEY,           -- dm-<a>-<b>, a < b
  a INTEGER NOT NULL,
  b INTEGER NOT NULL,
  last_text TEXT,
  last_uid INTEGER,
  last_ts INTEGER
);
CREATE INDEX IF NOT EXISTS dm_a ON dm_threads(a, last_ts);
CREATE INDEX IF NOT EXISTS dm_b ON dm_threads(b, last_ts);
CREATE TABLE IF NOT EXISTS legal_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,                 -- null when sent signed out, or after the account is deleted
  kind TEXT NOT NULL,              -- ip | privacy | safety | contact
  subject TEXT,
  details TEXT NOT NULL,
  contact TEXT,
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
);
-- v7: challenges between friends (one sends, the other accepts and checks in once a day)
CREATE TABLE IF NOT EXISTS friend_challenges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_id INTEGER NOT NULL,
  to_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  days INTEGER NOT NULL,          -- check-ins needed
  status TEXT NOT NULL DEFAULT 'sent',   -- sent | active | done | declined
  progress INTEGER NOT NULL DEFAULT 0,
  last_day TEXT,                  -- the day of the last check-in (one per day)
  created_at INTEGER NOT NULL,
  done_at INTEGER
);
CREATE INDEX IF NOT EXISTS fc_to ON friend_challenges(to_id, created_at);
CREATE INDEX IF NOT EXISTS fc_from ON friend_challenges(from_id, created_at);
-- v8: Pro bought on the Shopify store. One row per paid order, so a repeated webhook never adds time twice.
CREATE TABLE IF NOT EXISTS shop_orders (
  order_id TEXT PRIMARY KEY,
  email TEXT,
  user_id INTEGER,              -- NULL until an account with this email claims it
  days INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  claimed_at INTEGER
);
CREATE INDEX IF NOT EXISTS shop_orders_email ON shop_orders(email, user_id);
-- v10: anonymous product analytics and crash reports. Counts per day only: no user id, no IP, no content.
CREATE TABLE IF NOT EXISTS usage_events (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, name));
CREATE TABLE IF NOT EXISTS client_errors (day TEXT NOT NULL, sig TEXT NOT NULL, msg TEXT, src TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, sig));
-- v11: account reset marker (devices start over when it is newer than what they saw)
ALTER TABLE users ADD COLUMN reset_at INTEGER NOT NULL DEFAULT 0;
