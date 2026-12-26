-- voter is a keyed hash of an IP address, see worker.js. The totals are kept up to date by the triggers, so that
-- showing the counts doesn't read every vote.
CREATE TABLE IF NOT EXISTS votes (voter TEXT NOT NULL, game INTEGER NOT NULL, PRIMARY KEY (voter, game)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS totals (game INTEGER PRIMARY KEY, votes INTEGER NOT NULL);
CREATE TRIGGER IF NOT EXISTS voted AFTER INSERT ON votes BEGIN
  INSERT INTO totals (game, votes) VALUES (new.game, 1) ON CONFLICT (game) DO UPDATE SET votes = votes + 1;
END;
CREATE TRIGGER IF NOT EXISTS unvoted AFTER DELETE ON votes BEGIN
  UPDATE totals SET votes = votes - 1 WHERE game = old.game;
END;
