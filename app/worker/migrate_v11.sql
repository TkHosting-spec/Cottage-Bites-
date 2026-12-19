-- v11: account reset marker (devices start over when it is newer than what they saw)
ALTER TABLE users ADD COLUMN reset_at INTEGER NOT NULL DEFAULT 0;
