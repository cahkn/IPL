import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const season = searchParams.get('season');
  const team = searchParams.get('team');
  const venue = searchParams.get('venue');

  let query = 'SELECT * FROM matches WHERE 1=1';
  const args: any[] = [];

  if (season) {
    query += ' AND season = ?';
    args.push(season);
  }
  if (team) {
    query += ' AND (team1 = ? OR team2 = ?)';
    args.push(team, team);
  }
  if (venue) {
    query += ' AND venue LIKE ?';
    args.push(`%${venue}%`);
  }

  query += ' ORDER BY date DESC LIMIT 100';

  try {
    const result = await db.execute({ sql: query, args });
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json({ error: 'Failed to fetch matches' }, { status: 500 });
  }
}
