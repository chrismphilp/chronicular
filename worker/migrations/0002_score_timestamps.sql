-- SQLite requires a table copy for a non-constant default on populated tables.
-- Copy the totals separately before enabling the insert trigger to avoid recounting.
CREATE TABLE new_daily_scores (
  day TEXT NOT NULL,
  points INTEGER NOT NULL,
  players INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (day, points)
) WITHOUT ROWID;

CREATE TABLE new_receipts (
  day TEXT NOT NULL,
  id TEXT NOT NULL,
  points INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (day, id)
) WITHOUT ROWID;

INSERT INTO new_daily_scores (day, points, players)
  SELECT day, points, players FROM daily_scores;
INSERT INTO new_receipts (day, id, points)
  SELECT day, id, points FROM receipts;

DROP TRIGGER count_completion;
DROP TABLE receipts;
DROP TABLE daily_scores;
ALTER TABLE new_daily_scores RENAME TO daily_scores;
ALTER TABLE new_receipts RENAME TO receipts;

CREATE TRIGGER count_completion AFTER INSERT ON receipts
BEGIN
  INSERT INTO daily_scores (day, points, players)
  VALUES (NEW.day, NEW.points, 1)
  ON CONFLICT (day, points) DO UPDATE SET players = players + 1;
END;
