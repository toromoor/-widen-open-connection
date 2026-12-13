CREATE TABLE scores (seq INTEGER PRIMARY KEY AUTOINCREMENT, id TEXT UNIQUE NOT NULL, parent TEXT NOT NULL, notes TEXT NOT NULL, kind TEXT NOT NULL, signer TEXT NOT NULL, stamp INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX score_time ON scores(stamp);
--> statement-breakpoint
CREATE INDEX score_signer ON scores(signer, stamp);
--> statement-breakpoint
CREATE INDEX score_parent ON scores(parent, seq);
