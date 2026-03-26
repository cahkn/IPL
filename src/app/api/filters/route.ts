import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const seasons = await db.execute({ sql: 'SELECT DISTINCT season FROM matches ORDER BY season DESC', args: [] });
    const teams = await db.execute({
      sql: `SELECT DISTINCT team FROM (
        SELECT team1 as team FROM matches UNION SELECT team2 as team FROM matches
      ) ORDER BY team`,
      args: []
    });
    const venues = await db.execute({ sql: 'SELECT DISTINCT venue FROM matches WHERE venue IS NOT NULL ORDER BY venue', args: [] });

    return NextResponse.json({
      seasons: seasons.rows.map((r: any) => r.season),
      teams: teams.rows.map((r: any) => r.team),
      venues: venues.rows.map((r: any) => r.venue),
    });
  } catch (error) {
    console.error('Filters error:', error);
    return NextResponse.json({ error: 'Failed to fetch filters' }, { status: 500 });
  }
}
