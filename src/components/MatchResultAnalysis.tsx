"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { Trophy, Home, Plane, Scale } from 'lucide-react';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

interface MatchResultAnalysisProps {
  data: {
    distribution: any[];
    margins: any[];
    homeAway: any[] | null;
  };
  selectedTeam: string;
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

export default function MatchResultAnalysis({ data, selectedTeam }: MatchResultAnalysisProps) {
  if (!data) return (
    <div className="flex items-center justify-center p-20 bg-slate-900/50 border border-dashed border-slate-800 rounded-xl">
      <p className="text-slate-500">No result data available for current filters.</p>
    </div>
  );

  const { distribution = [], margins = [], homeAway = null } = data;


  const pieData = distribution.map((d: any) => ({
    name: String(d.result).charAt(0).toUpperCase() + String(d.result).slice(1),
    value: Number(d.count),
  }));

  const marginData = margins.map((m: any) => ({
    name: String(m.result).charAt(0).toUpperCase() + String(m.result).slice(1),
    'Avg Margin': Number(m.avg_margin),
  }));

  // Home vs Away Stats
  const hasHomeAway = homeAway && homeAway.length > 0;
  const homeStats = homeAway?.find(h => h.location === 'Home');
  const awayStats = homeAway?.find(h => h.location === 'Away');

  const homeWinPct = homeStats ? Math.round((Number(homeStats.wins) / Number(homeStats.total)) * 100) : 0;
  const awayWinPct = awayStats ? Math.round((Number(awayStats.wins) / Number(awayStats.total)) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Trophy className="text-blue-400" size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase font-bold">Total Games</p>
                <p className="text-2xl font-black text-white">
                  {distribution.reduce((acc, d) => acc + Number(d.count), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {selectedTeam && (
          <>
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <Home className="text-green-400" size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Home Win Rate</p>
                    <p className="text-2xl font-black text-white">{homeWinPct}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/10 rounded-lg">
                    <Plane className="text-orange-400" size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Away Win Rate</p>
                    <p className="text-2xl font-black text-white">{awayWinPct}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <Scale className="text-purple-400" size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold">Home Bias</p>
                    <p className="text-2xl font-black text-white">{homeWinPct - awayWinPct}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Win Distribution */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Win Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Avg Margins */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Average Win Margins</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={marginData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
                <YAxis tick={{ fill: '#64748b' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Avg Margin" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {hasHomeAway && (
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Home vs Away Performance Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <p className="text-sm text-slate-400 font-medium">Win Count Comparison</p>
                {homeAway.map((loc: any, i: number) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300 font-medium">{loc.location}</span>
                      <span className="text-slate-500">{loc.wins} / {loc.total} wins</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-700 ${loc.location === 'Home' ? 'bg-green-500' : 'bg-blue-500'}`}
                        style={{ width: `${(Number(loc.wins) / Number(loc.total)) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-col justify-center items-center p-6 bg-slate-800/20 rounded-2xl border border-slate-800">
                 <p className="text-slate-400 text-sm mb-2 font-medium">Performance Edge</p>
                 <div className="text-5xl font-black text-white mb-2">
                   {Math.abs(homeWinPct - awayWinPct)}%
                 </div>
                 <p className="text-slate-500 text-xs uppercase tracking-widest font-bold">
                   {homeWinPct > awayWinPct ? 'Stronger at Home' : 'Stronger Away'}
                 </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
