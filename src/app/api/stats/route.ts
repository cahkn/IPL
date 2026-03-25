import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const season = searchParams.get('season');
  const team = searchParams.get('team');

  try {
    // Basic stats
    let matchCountQuery = 'SELECT COUNT(*) as count FROM matches WHERE 1=1';
    let runCountQuery = 'SELECT SUM(total_runs) as sum FROM deliveries WHERE 1=1';
    let wicketCountQuery = "SELECT COUNT(*) as count FROM deliveries WHERE wicket_type IS NOT NULL AND wicket_type != '' AND wicket_type != 'retired hurt'";
    
    const params: any[] = [];
    if (season) {
      matchCountQuery += ' AND season = ?';
      params.push(season);
    let matchQuery = 'SELECT COUNT(*) as totalMatches FROM matches WHERE 1=1';
    const matchArgs: any[] = [];
    if (season) {
      matchQuery += ' AND season = ?';
      matchArgs.push(season);
    }
    if (team) {
      matchQuery += ' AND (team1 = ? OR team2 = ?)';
      matchArgs.push(team, team);
    }

    const matchStats = await db.execute({ sql: matchQuery, args: matchArgs });
    const totalMatches = Number(matchStats.rows[0]?.totalMatches || 0);

    let deliveryQuery = `
      SELECT 
        SUM(runs_off_bat + extras) as totalRuns,
        COUNT(CASE WHEN wicket_type IS NOT NULL AND wicket_type != 'run out' THEN 1 END) as totalWickets
      FROM deliveries 
      JOIN matches ON deliveries.match_id = matches.id
      WHERE 1=1
    `;
    const deliveryArgs: any[] = [];
    if (season) {
      deliveryQuery += ' AND matches.season = ?';
      deliveryArgs.push(season);
    }
    if (team) {
      deliveryQuery += ' AND deliveries.batting_team = ?';
      deliveryArgs.push(team);
    }

    const deliveryStats = await db.execute({ sql: deliveryQuery, args: deliveryArgs });
    const row = deliveryStats.rows[0];

    // Top Batsmen
    let batsmenQuery = `
      SELECT striker, SUM(runs_off_bat) as runs
      FROM deliveries
      JOIN matches ON deliveries.match_id = matches.id
      WHERE 1=1
    `;
    if (season) batsmenQuery += ' AND matches.season = ?';
    batsmenQuery += ' GROUP BY striker ORDER BY runs DESC LIMIT 5';
    
    const topBatsmen = await db.execute({ sql: batsmenQuery, args: season ? [season] : [] });

    return NextResponse.json({
      totalMatches,
      totalRuns: Number(row?.totalRuns || 0),
      totalWickets: Number(row?.totalWickets || 0),
      topBatsmen: topBatsmen.rows.map(r => ({ name: r.striker, runs: Number(r.runs) })),
    });
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json({ error: 'Failed to fetch statistics' }, { status: 500 });
  }
}
