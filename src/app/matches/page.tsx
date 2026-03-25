import { Search, MapPin, Calendar, Trophy, ChevronRight } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import Link from 'next/link';

async function getMatches(params: any = {}) {
  const url = new URL('http://localhost:3000/api/matches');
  Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));
  
  const res = await fetch(url.toString(), { cache: 'no-store' });
  if (!res.ok) return [];
  return res.json();
}

export default async function MatchesPage({ searchParams }: { searchParams: any }) {
  const matches = await getMatches(searchParams);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Match Explorer</h1>
          <p className="text-slate-400 mt-2">Browse historical IPL matches and result details.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2">
          <Search size={18} className="text-slate-500" />
          <input 
            type="text" 
            placeholder="Search venue or team..." 
            className="bg-transparent border-none outline-none text-sm text-slate-200 placeholder:text-slate-600 w-full md:w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((match: any) => (
          <Card key={match.id} className="bg-slate-900 border-slate-800 hover:border-green-500/50 transition-all group cursor-pointer overflow-hidden">
            <div className="bg-slate-950 p-4 border-b border-slate-800 flex justify-between items-center text-xs text-slate-500 uppercase tracking-wider font-semibold">
              <span className="flex items-center gap-1">
                <Calendar size={12} /> {match.date}
              </span>
              <span className="text-green-500 bg-green-500/10 px-2 py-0.5 rounded">
                Season {match.season}
              </span>
            </div>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className={cn(
                      "text-lg font-bold transition-colors",
                      match.winner === match.team1 ? "text-green-400" : "text-slate-200"
                    )}>{match.team1}</p>
                    <p className={cn(
                      "text-lg font-bold transition-colors",
                      match.winner === match.team2 ? "text-green-400" : "text-slate-200"
                    )}>{match.team2}</p>
                  </div>
                  <ChevronRight size={24} className="text-slate-700 group-hover:text-green-500 transition-colors" />
                </div>

                <div className="pt-4 border-t border-slate-800/50 space-y-2">
                  <div className="flex items-start gap-2 text-xs text-slate-400">
                    <MapPin size={14} className="mt-0.5 shrink-0" />
                    <span>{match.venue}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                    <Trophy size={14} className="text-yellow-500 shrink-0" />
                    <span>{match.winner} won by {match.result_margin} {match.result}</span>
                  </div>
                </div>

                <div className="pt-2">
                   <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-800 text-[10px] font-bold text-slate-400 rounded-full">
                    POM: {match.player_of_match}
                   </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {matches.length === 0 && (
        <div className="text-center py-20 bg-slate-900/50 border border-slate-800 rounded-xl border-dashed">
          <p className="text-slate-500">No matches found for the selected filters.</p>
        </div>
      )}
    </div>
  );
}

// Reuse cn from lib
import { cn } from '@/lib/utils';
