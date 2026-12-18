CREATE TABLE IF NOT EXISTS cert_attempt (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day INTEGER NOT NULL,
    result TEXT NOT NULL,
    answer TEXT,
    created_at INTEGER NOT NULL,
    slot TEXT NOT NULL DEFAULT 'code'
);
