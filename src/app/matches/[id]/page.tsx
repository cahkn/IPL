import { 
  ChevronLeft, 
  MapPin, 
  Users, 
  Target,
  Trophy
} from 'lucide-react';
import Link from 'next/link';
import db from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getMatchDetails(id: string) {
  const matchResult = await db.execute({
    sql: 'SELECT * FROM matches WHERE id = ?',
    args: [id]
  });

  const deliveryResult = await db.execute({
    sql: 'SELECT * FROM deliveries WHERE match_id = ? ORDER BY inning, over, ball',
    args: [id]
  });

  return {
    match: matchResult.rows[0],
    deliveries: deliveryResult.rows
  };
}

export default async function MatchDetailsPage({ params }: { params: { id: string } }) {
  const { match, deliveries } = await getMatchDetails(params.id);

  if (!match) return <div>Match not found</div>;

  // Aggregate some innings stats
  const innings1 = deliveries.filter((d: any) => d.inning === 1);
  const innings2 = deliveries.filter((d: any) => d.inning === 2);

  const getInningsStats = (balls: any[]) => {
    const runs = balls.reduce((sum, b) => sum + b.total_runs, 0);
    const wickets = balls.filter(b => b.wicket_type).length;
    const extras = balls.reduce((sum, b) => sum + b.extras, 0);
    return { runs, wickets, extras };
  };

  const i1Stats = getInningsStats(innings1);
  const i2Stats = getInningsStats(innings2);

  return (
    <div className="space-y-8">
      <Link href="/matches" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
        <ChevronLeft size={20} /> Back to Explorer
      </Link>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left space-y-2">
            <h2 className="text-4xl font-black text-white">{String(match.team1)}</h2>
            <div className="text-2xl font-bold text-green-500">{i1Stats.runs}/{i1Stats.wickets}</div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="px-4 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-500 uppercase tracking-widest">VS</div>
            <div className="text-slate-500 font-medium text-sm">Target: {i1Stats.runs + 1}</div>
          </div>

          <div className="text-center md:text-right space-y-2">
            <h2 className="text-4xl font-black text-white">{String(match.team2)}</h2>
            <div className="text-2xl font-bold text-green-500">{i2Stats.runs}/{i2Stats.wickets}</div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-wrap justify-center gap-12">
          <div className="flex items-center gap-3">
             <MapPin className="text-slate-500" size={20} />
             <div>
               <p className="text-xs text-slate-500 uppercase font-bold">Venue</p>
               <p className="text-sm text-slate-300">{String(match.venue)}</p>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <Trophy className="text-yellow-500" size={20} />
             <div>
               <p className="text-xs text-slate-500 uppercase font-bold">Winner</p>
               <p className="text-sm text-slate-300">{String(match.winner)}</p>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <Users className="text-blue-500" size={20} />
             <div>
               <p className="text-xs text-slate-500 uppercase font-bold">Player of Match</p>
               <p className="text-sm text-slate-300">{String(match.player_of_match)}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Innings 1 Timeline</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-2">
              {innings1.filter((d: any) => d.total_runs > 3 || d.wicket_type).map((d: any, i: number) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-slate-950 rounded-lg border border-slate-800/50">
                  <span className="text-xs font-mono text-slate-500 w-10">{d.over}.{d.ball}</span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-300">
                      <span className="font-bold text-white">{d.striker}</span> to <span className="font-bold text-white">{d.bowler}</span>
                    </p>
                    {d.wicket_type && <p className="text-xs text-red-500 font-bold uppercase mt-1">WICKET! ({d.wicket_type})</p>}
                  </div>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black",
                    d.total_runs >= 6 ? "bg-orange-500 text-white" : 
                    d.total_runs >= 4 ? "bg-blue-500 text-white" : 
                    d.wicket_type ? "bg-red-500 text-white" : "bg-slate-800 text-slate-400"
                  )}>
                    {d.wicket_type ? 'W' : d.total_runs}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle>Innings 2 Timeline</CardTitle>
          </CardHeader>
          <CardContent className="h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            <div className="space-y-2">
              {innings2.filter((d: any) => d.total_runs > 3 || d.wicket_type).map((d: any, i: number) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-slate-950 rounded-lg border border-slate-800/50">
                  <span className="text-xs font-mono text-slate-500 w-10">{d.over}.{d.ball}</span>
                  <div className="flex-1">
                    <p className="text-sm text-slate-300">
                      <span className="font-bold text-white">{d.striker}</span> to <span className="font-bold text-white">{d.bowler}</span>
                    </p>
                    {d.wicket_type && <p className="text-xs text-red-500 font-bold uppercase mt-1">WICKET! ({d.wicket_type})</p>}
                  </div>
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black",
                    d.total_runs >= 6 ? "bg-orange-500 text-white" : 
                    d.total_runs >= 4 ? "bg-blue-500 text-white" : 
                    d.wicket_type ? "bg-red-500 text-white" : "bg-slate-800 text-slate-400"
                  )}>
                    {d.wicket_type ? 'W' : d.total_runs}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
