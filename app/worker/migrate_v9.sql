-- v9: usernames can be changed once every 14 days
ALTER TABLE users ADD COLUMN username_changed_at INTEGER NOT NULL DEFAULT 0;
-- v9: a profile picture picked from a set of objects (key such as 'rocket'); NULL = initials
ALTER TABLE users ADD COLUMN avatar TEXT;
