import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const seasons = searchParams.get('season')?.split(',').filter(Boolean) || [];
  const teams = searchParams.get('team')?.split(',').filter(Boolean) || [];
  const venue = searchParams.get('venue');
  const stage = searchParams.get('stage');
  const homeAway = searchParams.get('homeAway');

  const HOME_CITIES: Record<string, string> = {
    "Chennai Super Kings": "Chennai",
    "Deccan Chargers": "Hyderabad",
    "Delhi Capitals": "Delhi",
    "Delhi Daredevils": "Delhi",
    "Gujarat Lions": "Rajkot",
    "Gujarat Titans": "Ahmedabad",
    "Kings XI Punjab": "Chandigarh",
    "Kochi Tuskers Kerala": "Kochi",
    "Kolkata Knight Riders": "Kolkata",
    "Lucknow Super Giants": "Lucknow",
    "Mumbai Indians": "Mumbai",
    "Pune Warriors": "Pune",
    "Punjab Kings": "Mumbai",
    "Rajasthan Royals": "Jaipur",
    "Rising Pune Supergiant": "Pune",
    "Rising Pune Supergiants": "Pune",
    "Royal Challengers Bangalore": "Bangalore",
    "Royal Challengers Bengaluru": "Bengaluru",
    "Sunrisers Hyderabad": "Hyderabad"
  };

  try {
    // 1. Build the base subquery for matches with specialized filtering
    let matchSubquery = `
      SELECT *, 
        ROW_NUMBER() OVER(PARTITION BY season ORDER BY date ASC) as r_asc,
        ROW_NUMBER() OVER(PARTITION BY season ORDER BY date DESC) as r_desc
      FROM matches
    `;

    const subFilters: string[] = ['1=1'];
    const subArgs: any[] = [];

    if (seasons.length > 0) {
      subFilters.push(`season IN (${seasons.map(() => '?').join(',')})`);
      subArgs.push(...seasons);
    }

    // Apply stage filters
    if (stage === 'first10') subFilters.push('r_asc <= 10');
    else if (stage === 'last10') subFilters.push('r_desc <= 10');
    else if (stage === 'pressure') subFilters.push("(match_type != 'League' OR r_desc <= 15)");

    const subClause = subFilters.join(' AND ');

    // 2. Final where clause for external filters (team, venue, home/away)
    const matchWhere: string[] = ['1=1'];
    const matchArgs: any[] = [];

    if (teams.length > 0) {
      const teamMakers = teams.map(() => '?').join(',');
      matchWhere.push(`(m.team1 IN (${teamMakers}) OR m.team2 IN (${teamMakers}))`);
      matchArgs.push(...teams, ...teams);
    }
    if (venue) { matchWhere.push('m.venue LIKE ?'); matchArgs.push(`%${venue}%`); }

    // Home/Away logic (only if 1 team is selected for clarity, otherwise it's complex)
    if (teams.length === 1 && homeAway) {
      const team = teams[0];
      const homeCity = HOME_CITIES[team];
      if (homeCity) {
        if (homeAway === 'home') {
          matchWhere.push(`((m.team1 = ? AND m.city = ?) OR (m.team2 = ? AND m.city = ?))`);
          matchArgs.push(team, homeCity, team, homeCity);
        } else if (homeAway === 'away') {
          matchWhere.push(`((m.team1 = ? AND m.city != ?) OR (m.team2 = ? AND m.city != ?))`);
          matchArgs.push(team, homeCity, team, homeCity);
        }
      }
    }

    const whereClause = matchWhere.join(' AND ');

    // The core dataset of matches filtered by stage and filters
    const baseMatchSQL = `
      (SELECT * FROM (${matchSubquery}) WHERE ${subClause}) m
    `;

    // ─── TOSS ANALYSIS ─────────────────────────────────────
    const tossDecisions = await db.execute({
      sql: `SELECT toss_decision, COUNT(*) as count FROM ${baseMatchSQL} WHERE ${whereClause} AND toss_decision IS NOT NULL GROUP BY toss_decision`,
      args: [...subArgs, ...matchArgs]
    });

    const tossWinMatchWin = await db.execute({
      sql: `SELECT COUNT(*) as total, SUM(CASE WHEN toss_winner = winner THEN 1 ELSE 0 END) as toss_win_match_win FROM ${baseMatchSQL} WHERE ${whereClause} AND winner IS NOT NULL`,
      args: [...subArgs, ...matchArgs]
    });

    const batFirstWins = await db.execute({
      sql: `SELECT COUNT(*) as total, SUM(CASE WHEN toss_decision = 'bat' AND toss_winner = winner THEN 1 WHEN toss_decision = 'field' AND toss_winner != winner THEN 1 ELSE 0 END) as bat_first_wins FROM ${baseMatchSQL} WHERE ${whereClause} AND winner IS NOT NULL AND toss_decision IS NOT NULL`,
      args: [...subArgs, ...matchArgs]
    });

    const tossSeasonTrend = await db.execute({
      sql: `SELECT m.season, SUM(CASE WHEN toss_decision = 'bat' THEN 1 ELSE 0 END) as bat_first, SUM(CASE WHEN toss_decision = 'field' THEN 1 ELSE 0 END) as field_first FROM ${baseMatchSQL} WHERE ${whereClause} AND toss_decision IS NOT NULL GROUP BY m.season ORDER BY m.season`,
      args: [...subArgs, ...matchArgs]
    });

    const tossCorrelationBySeason = await db.execute({
      sql: `SELECT m.season, COUNT(*) as total, SUM(CASE WHEN toss_winner = winner THEN 1 ELSE 0 END) as wins FROM ${baseMatchSQL} WHERE ${whereClause} AND winner IS NOT NULL GROUP BY m.season ORDER BY m.season`,
      args: [...subArgs, ...matchArgs]
    });

    // ─── POWERPLAY (OVERS 0-5) ─────────────────────────────
    // Note: PP analysis with multi-team filter can be tricky, we'll keep it as is (batting_team in selections)
    let ppTeamClause = '1=1';
    let ppTeamArgs: any[] = [];
    if (teams.length > 0) {
      ppTeamClause = `d.batting_team IN (${teams.map(() => '?').join(',')})`;
      ppTeamArgs = [...teams];
    }

    const ppBySeason = await db.execute({
      sql: `SELECT m.season, ROUND(CAST(SUM(d.runs_off_bat + d.extras) AS FLOAT) / COUNT(DISTINCT d.match_id || '-' || d.inning), 1) as avg_pp_runs FROM deliveries d JOIN ${baseMatchSQL} ON d.match_id = m.id WHERE d.over < 6 AND ${ppTeamClause} AND ${whereClause} GROUP BY m.season ORDER BY m.season`,
      args: [...ppTeamArgs, ...subArgs, ...matchArgs]
    });

    const ppTopScorers = await db.execute({
      sql: `SELECT d.striker, SUM(d.runs_off_bat) as runs FROM deliveries d JOIN ${baseMatchSQL} ON d.match_id = m.id WHERE d.over < 6 AND ${ppTeamClause} AND ${whereClause} GROUP BY d.striker ORDER BY runs DESC LIMIT 5`,
      args: [...ppTeamArgs, ...subArgs, ...matchArgs]
    });

    const ppByTeam = await db.execute({
      sql: `SELECT d.batting_team as team, ROUND(CAST(SUM(d.runs_off_bat + d.extras) AS FLOAT) / COUNT(DISTINCT d.match_id || '-' || d.inning), 1) as avg_pp_runs FROM deliveries d JOIN ${baseMatchSQL} ON d.match_id = m.id WHERE d.over < 6 AND ${whereClause} GROUP BY d.batting_team ORDER BY avg_pp_runs DESC`,
      args: [...subArgs, ...matchArgs]
    });

    const ppWicketsBySeason = await db.execute({
      sql: `SELECT m.season, ROUND(CAST(SUM(CASE WHEN d.wicket_type IS NOT NULL THEN 1 ELSE 0 END) AS FLOAT) / COUNT(DISTINCT d.match_id || '-' || d.inning), 1) as avg_pp_wickets FROM deliveries d JOIN ${baseMatchSQL} ON d.match_id = m.id WHERE d.over < 6 AND ${ppTeamClause} AND ${whereClause} GROUP BY m.season ORDER BY m.season`,
      args: [...ppTeamArgs, ...subArgs, ...matchArgs]
    });

    // ─── MATCH RESULT ANALYSIS ─────────────────────────────
    const resultDistribution = await db.execute({
      sql: `SELECT result, COUNT(*) as count FROM ${baseMatchSQL} WHERE ${whereClause} AND result != 'no result' AND winner IS NOT NULL GROUP BY result`,
      args: [...subArgs, ...matchArgs]
    });

    const avgMargins = await db.execute({
      sql: `SELECT result, ROUND(AVG(result_margin), 1) as avg_margin FROM ${baseMatchSQL} WHERE ${whereClause} AND result != 'no result' AND winner IS NOT NULL GROUP BY result`,
      args: [...subArgs, ...matchArgs]
    });

    let homeAwayStats = null;
    if (teams.length === 1) {
      const team = teams[0];
      const hCity = HOME_CITIES[team];
      if (hCity) {
        homeAwayStats = await db.execute({
          sql: `SELECT CASE WHEN city = ? THEN 'Home' ELSE 'Away' END as location, COUNT(*) as total, SUM(CASE WHEN winner = ? THEN 1 ELSE 0 END) as wins FROM ${baseMatchSQL} WHERE ${subClause} AND (team1 = ? OR team2 = ?) GROUP BY location`,
          args: [hCity, ...subArgs, team, team, team]
        });
      }
    }

    // ─── DETAILED MATCH LIST ──────────────────────────────
    const matchesList = await db.execute({
      sql: `SELECT 
              m.id, m.team1, m.team2, m.venue, m.winner, m.toss_winner, m.result_margin, m.result, m.date,
              (SELECT SUM(runs_off_bat + extras) FROM deliveries d WHERE d.match_id = m.id) as total_runs
            FROM ${baseMatchSQL} WHERE ${whereClause}
            ORDER BY m.date DESC LIMIT 50`,
      args: [...subArgs, ...matchArgs]
    });

    return NextResponse.json({
      toss: {
        decisions: tossDecisions.rows,
        tossWinMatchWin: tossWinMatchWin.rows[0],
        batFirstWins: batFirstWins.rows[0],
        seasonTrend: tossSeasonTrend.rows,
        correlationBySeason: tossCorrelationBySeason.rows,
      },
      powerplay: {
        bySeason: ppBySeason.rows,
        topScorers: ppTopScorers.rows,
        byTeam: ppByTeam.rows,
        wicketsBySeason: ppWicketsBySeason.rows,
      },
      results: {
        distribution: resultDistribution.rows,
        margins: avgMargins.rows,
        homeAway: homeAwayStats?.rows || null,
      },
      matches: matchesList.rows
    });
  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json({ error: 'Failed to fetch analysis data' }, { status: 500 });
  }
}


