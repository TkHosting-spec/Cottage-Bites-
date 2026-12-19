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
