CREATE TABLE daily_scores (
  day TEXT NOT NULL,
  points INTEGER NOT NULL,
  players INTEGER NOT NULL,
  PRIMARY KEY (day, points)
) WITHOUT ROWID;

CREATE TABLE receipts (
  day TEXT NOT NULL,
  id TEXT NOT NULL,
  points INTEGER NOT NULL,
  PRIMARY KEY (day, id)
) WITHOUT ROWID;

-- A retried submission never fires this trigger, even from a second tab.
CREATE TRIGGER count_completion AFTER INSERT ON receipts
BEGIN
  INSERT INTO daily_scores (day, points, players)
  VALUES (NEW.day, NEW.points, 1)
  ON CONFLICT (day, points) DO UPDATE SET players = players + 1;
END;
