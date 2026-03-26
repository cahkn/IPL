"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LineChart, Line, ComposedChart } from 'recharts';
import { Zap, Award, Users } from 'lucide-react';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

interface PowerplayProps {
  data: {
    bySeason: any[];
    topScorers: any[];
    byTeam: any[];
    wicketsBySeason: any[];
  };
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl">
        <p className="text-slate-300 text-sm font-medium mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-sm" style={{ color: p.color }}>
            {p.name}: <span className="font-bold">{p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function PowerplayAnalysis({ data }: PowerplayProps) {
  if (!data) return (
    <div className="flex items-center justify-center p-20 bg-slate-900/50 border border-dashed border-slate-800 rounded-xl">
      <p className="text-slate-500">No powerplay data available for current filters.</p>
    </div>
  );

  const { bySeason = [], topScorers = [], byTeam = [], wicketsBySeason = [] } = data;


  const seasonData = bySeason.map((s: any, i: number) => {
    const wkt = wicketsBySeason[i];
    return {
      season: String(s.season),
      'Avg Runs': Number(s.avg_pp_runs),
      'Avg Wickets': wkt ? Number(wkt.avg_pp_wickets) : 0,
    };
  });

  const teamData = byTeam.map((t: any) => ({
    team: String(t.team).replace(/\s+/g, ' ').substring(0, 20),
    'Avg PP Runs': Number(t.avg_pp_runs),
  }));

  const overallAvg = bySeason.length > 0
    ? (bySeason.reduce((s: number, r: any) => s + Number(r.avg_pp_runs), 0) / bySeason.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <CardContent className="pt-6 text-center">
            <Zap className="mx-auto text-yellow-400 mb-2" size={28} />
            <div className="text-3xl font-black text-yellow-400">{overallAvg}</div>
            <p className="text-slate-400 text-sm mt-1">Avg Powerplay Runs</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <CardContent className="pt-6 text-center">
            <Award className="mx-auto text-green-400 mb-2" size={28} />
            <div className="text-3xl font-black text-green-400">{topScorers[0] ? Number(topScorers[0].runs).toLocaleString() : '-'}</div>
            <p className="text-slate-400 text-sm mt-1">Top PP Scorer Runs</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <CardContent className="pt-6 text-center">
            <Users className="mx-auto text-purple-400 mb-2" size={28} />
            <div className="text-3xl font-black text-purple-400">{byTeam.length}</div>
            <p className="text-slate-400 text-sm mt-1">Teams Analyzed</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Avg PP Runs + Wickets per Season */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Powerplay Runs & Wickets by Season</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={seasonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="season" tick={{ fill: '#64748b', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ color: '#94a3b8' }} />
                <Bar yAxisId="left" dataKey="Avg Runs" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="Avg Wickets" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top PP Scorers */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Award className="text-yellow-500" size={20} />
              Top Powerplay Scorers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topScorers.map((p: any, i: number) => {
                const maxRuns = Number(topScorers[0]?.runs || 1);
                const pct = (Number(p.runs) / maxRuns) * 100;
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 font-mono text-sm w-5">{i + 1}</span>
                        <span className="text-slate-200 font-medium text-sm">{String(p.striker)}</span>
                      </div>
                      <span className="text-yellow-400 font-bold text-sm">{Number(p.runs).toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${COLORS[i]}, ${COLORS[i]}88)` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team-wise PP Scores */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Team-wise Avg Powerplay Score</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={Math.max(300, teamData.length * 35)}>
            <BarChart data={teamData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis type="category" dataKey="team" tick={{ fill: '#94a3b8', fontSize: 11 }} width={150} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Avg PP Runs" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
