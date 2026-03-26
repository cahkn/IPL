import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const sqliteDb = new Database(path.join(DATA_DIR, 'ipl.db'));

const db = {
  execute: async (query: string | { sql: string; args: any[] }): Promise<{ rows: any[] }> => {
    if (typeof query === 'string') {
      sqliteDb.exec(query);
      return { rows: [] };
    } else {
      const stmt = sqliteDb.prepare(query.sql);
      const rows = stmt.all(...query.args);
      return { rows };
    }
  }
};

export default db;

// Note: Tables will be created by the import script or a migration script.
// For Next.js development, we'll ensure they exist.
export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS matches (
      id INTEGER PRIMARY KEY,
      season TEXT,
      date TEXT,
      city TEXT,
      venue TEXT,
      team1 TEXT,
      team2 TEXT,
      toss_winner TEXT,
      toss_decision TEXT,
      winner TEXT,
      result TEXT,
      result_margin INTEGER,
      player_of_match TEXT,
      match_type TEXT
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      match_id INTEGER,
      inning INTEGER,
      over INTEGER,
      ball INTEGER,
      batting_team TEXT,
      bowling_team TEXT,
      striker TEXT,
      non_striker TEXT,
      bowler TEXT,
      runs_off_bat INTEGER,
      extras INTEGER,
      wides INTEGER,
      noballs INTEGER,
      byes INTEGER,
      legbyes INTEGER,
      penalty INTEGER,
      wicket_type TEXT,
      player_dismissed TEXT,
      fielder TEXT,
      total_runs INTEGER,
      FOREIGN KEY (match_id) REFERENCES matches(id)
    );
  `);
}
