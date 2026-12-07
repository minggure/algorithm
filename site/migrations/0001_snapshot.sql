CREATE TABLE IF NOT EXISTS sync_snapshot (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    checked_at INTEGER NOT NULL,
    body TEXT NOT NULL
);
