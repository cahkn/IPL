"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar, MapPin, Trophy, Coins, Target, Hash } from 'lucide-react';

interface Match {
  id: number;
  team1: string;
  team2: string;
  venue: string;
  winner: string;
  toss_winner: string;
  result_margin: number;
  result: string;
  date: string;
  total_runs: number;
}

interface MatchTableProps {
  matches: Match[];
}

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

export default function MatchTable({ matches }: MatchTableProps) {
  if (!matches || matches.length === 0) return null;

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Hash className="text-green-500" size={20} />
            Filtered Match History
          </CardTitle>
          <p className="text-slate-400 text-sm mt-1">Showing latest 50 matches for current filters</p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-xl border border-slate-800 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400 font-bold">Match Date</TableHead>
                <TableHead className="text-slate-400 font-bold">Teams (Home vs Away)</TableHead>
                <TableHead className="text-slate-400 font-bold">Venue</TableHead>
                <TableHead className="text-slate-400 font-bold">Winner</TableHead>
                <TableHead className="text-slate-400 font-bold">Toss</TableHead>
                <TableHead className="text-slate-400 font-bold text-center">Total Runs</TableHead>
                <TableHead className="text-slate-400 font-bold text-right">Margin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map((match) => {
                // Simplified Home/Away logic for display
                // If it's team1's home city, show team1 as Home
                // We don't have city here, let's assume team1 is effectively Home for this UI
                return (
                  <TableRow key={match.id} className="border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <TableCell className="font-mono text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <Calendar size={12} />
                        {new Date(match.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-semibold text-slate-200">{match.team1}</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-tighter font-bold">vs</span>
                        <span className="text-sm font-semibold text-slate-200">{match.team2}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[150px]">
                      <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                        <MapPin size={12} className="flex-shrink-0" />
                        <span className="truncate">{match.venue}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Trophy size={14} className="text-yellow-500" />
                        <span className="text-sm font-bold text-green-400">{match.winner}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Coins size={14} className="text-blue-400" />
                        <span>{match.toss_winner}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="bg-slate-800/50 py-1 px-2 rounded-md inline-block border border-slate-700/50">
                        <span className="text-sm font-black text-white">{match.total_runs || '-'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-bold text-slate-200">{match.result_margin}</span>
                        <span className="text-[10px] text-slate-500 uppercase">{match.result}</span>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
