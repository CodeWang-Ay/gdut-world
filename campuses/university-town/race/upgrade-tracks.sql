-- Run once on a pre-club database. Existing invitations and times stay on the ring.
ALTER TABLE challenges ADD COLUMN track TEXT NOT NULL DEFAULT 'ring';
ALTER TABLE runs ADD COLUMN track TEXT NOT NULL DEFAULT 'ring';
CREATE INDEX IF NOT EXISTS race_board ON runs(track,room,finished,player);
