-- v10: anonymous product analytics and crash reports. Counts per day only: no user id, no IP, no content.
CREATE TABLE IF NOT EXISTS usage_events (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, name));
CREATE TABLE IF NOT EXISTS client_errors (day TEXT NOT NULL, sig TEXT NOT NULL, msg TEXT, src TEXT, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, sig));
