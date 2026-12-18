-- Proof v3: the shared daily challenge.
CREATE TABLE IF NOT EXISTS challenge_done (
  user_id INTEGER NOT NULL,
  day TEXT NOT NULL,               -- UTC date, the same challenge for everyone
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, day)
);
CREATE INDEX IF NOT EXISTS challenge_day ON challenge_done(day);
