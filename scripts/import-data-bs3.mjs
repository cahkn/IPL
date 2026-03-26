import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import Database from 'better-sqlite3';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'ipl.db');
const EXTRACTED_DIR = path.join(DATA_DIR, 'extracted');

function run() {
  console.log('Starting data import from extracted Cricsheet files...');

  if (!fs.existsSync(EXTRACTED_DIR)) {
    console.error('Extracted directory not found!');
    return;
  }

  // Remove old db if exists to start fresh
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('Removed old database.');
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // Create tables
  db.exec(`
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

  db.exec(`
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

  db.exec(`CREATE INDEX IF NOT EXISTS idx_deliveries_match_id ON deliveries(match_id);`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_matches_season ON matches(season);`);

  const files = fs.readdirSync(EXTRACTED_DIR);
  const infoFiles = files.filter(f => f.endsWith('_info.csv'));
  const deliveryFiles = files.filter(f => f.endsWith('.csv') && !f.endsWith('_info.csv') && f !== 'all_matches.csv');

  console.log(`Found ${infoFiles.length} match info files and ${deliveryFiles.length} delivery files.`);

  // Prepared statements
  const insertMatch = db.prepare(`
    INSERT OR REPLACE INTO matches (
      id, season, date, city, venue, team1, team2,
      toss_winner, toss_decision, winner, result,
      result_margin, player_of_match, match_type
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertDelivery = db.prepare(`
    INSERT INTO deliveries (
      match_id, inning, over, ball, batting_team, bowling_team,
      striker, non_striker, bowler, runs_off_bat, extras,
      wides, noballs, byes, legbyes, penalty, wicket_type,
      player_dismissed, fielder, total_runs
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Import matches
  console.log('Importing matches...');
  const insertMatches = db.transaction(() => {
    for (const infoFile of infoFiles) {
      const matchId = parseInt(infoFile.split('_')[0]);
      const content = fs.readFileSync(path.join(EXTRACTED_DIR, infoFile), 'utf8');
      const lines = content.split('\n');

      const info = { id: matchId, teams: [] };
      for (const line of lines) {
        const parts = line.split(',');
        if (parts[0] === 'info') {
          const key = parts[1];
          const value = parts.slice(2).join(',').replace(/^"|"$/g, '').trim();
          if (key === 'team') info.teams.push(value);
          else if (key === 'season') info.season = value;
          else if (key === 'date') info.date = value;
          else if (key === 'city') info.city = value;
          else if (key === 'venue') info.venue = value;
          else if (key === 'toss_winner') info.toss_winner = value;
          else if (key === 'toss_decision') info.toss_decision = value;
          else if (key === 'winner') info.winner = value;
          else if (key === 'player_of_match') info.player_of_match = value;
          else if (key === 'outcome') info.result = value;
          else if (key === 'winner_runs') { info.result = 'runs'; info.result_margin = parseInt(value); }
          else if (key === 'winner_wickets') { info.result = 'wickets'; info.result_margin = parseInt(value); }
        }
      }

      insertMatch.run(
        info.id, info.season || null, info.date || null, info.city || null, info.venue || null,
        info.teams[0] || null, info.teams[1] || null, info.toss_winner || null,
        info.toss_decision || null, info.winner || null, info.result || null,
        info.result_margin || null, info.player_of_match || null, 'League'
      );
    }
  });
  insertMatches();
  console.log(`Matches imported: ${infoFiles.length}`);

  // Import deliveries in batches
  console.log('Importing deliveries...');
  let totalDeliveries = 0;
  let count = 0;

  const insertDeliveriesBatch = db.transaction((rows) => {
    for (const r of rows) {
      insertDelivery.run(...r);
    }
  });

  for (const deliveryFile of deliveryFiles) {
    const content = fs.readFileSync(path.join(EXTRACTED_DIR, deliveryFile), 'utf8');
    const results = Papa.parse(content, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
    });

    const rows = [];
    for (const d of results.data) {
      const runs = d.runs_off_bat ?? 0;
      const extras = d.extras ?? 0;
      rows.push([
        d.match_id, d.innings, Math.floor(d.ball), Math.round((d.ball % 1) * 10),
        d.batting_team, d.bowling_team, d.striker, d.non_striker, d.bowler,
        runs, extras, d.wides || 0, d.noballs || 0, d.byes || 0, d.legbyes || 0,
        d.penalty || 0, d.wicket_type || null, d.player_dismissed || null,
        d.fielder || null, runs + extras
      ]);
    }

    if (rows.length > 0) {
      insertDeliveriesBatch(rows);
      totalDeliveries += rows.length;
    }

    count++;
    if (count % 100 === 0) console.log(`Processed ${count}/${deliveryFiles.length} match files (${totalDeliveries} deliveries so far).`);
  }

  console.log(`\nData import complete! ${infoFiles.length} matches, ${totalDeliveries} deliveries.`);
  db.close();
}

run();
