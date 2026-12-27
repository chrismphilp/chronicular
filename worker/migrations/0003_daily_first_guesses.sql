-- Count positions in play order. No individual guess history is retained.
CREATE TABLE daily_first_guesses (
  day TEXT NOT NULL,
  turn INTEGER NOT NULL CHECK (turn BETWEEN 1 AND 6),
  gap INTEGER NOT NULL CHECK (gap BETWEEN 0 AND turn),
  players INTEGER NOT NULL,
  PRIMARY KEY (day, turn, gap)
) WITHOUT ROWID;
