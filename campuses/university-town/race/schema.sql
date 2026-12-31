CREATE TABLE IF NOT EXISTS challenges (
 code TEXT PRIMARY KEY, title TEXT NOT NULL, deadline INTEGER NOT NULL,
 track TEXT NOT NULL DEFAULT 'ring'
);
CREATE TABLE IF NOT EXISTS runs (
 id TEXT PRIMARY KEY, player TEXT NOT NULL, nickname TEXT NOT NULL, car TEXT NOT NULL,
 room TEXT NOT NULL, started INTEGER NOT NULL, finished INTEGER, ms INTEGER,
 track TEXT NOT NULL DEFAULT 'ring'
);
CREATE INDEX IF NOT EXISTS race_board ON runs(track,room,finished,player);
CREATE INDEX IF NOT EXISTS race_started ON runs(started) WHERE finished IS NULL;
