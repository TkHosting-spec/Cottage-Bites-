-- v6: profiles (bio, goal visibility), message inbox, activity timestamps, legal and IP reports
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
