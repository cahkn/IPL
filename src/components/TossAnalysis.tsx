"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { Coins, TrendingUp, Target } from 'lucide-react';

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

interface TossAnalysisProps {
  data: {
    decisions: any[];
    tossWinMatchWin: any;
    batFirstWins: any;
    seasonTrend: any[];
    correlationBySeason: any[];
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

export default function TossAnalysis({ data }: TossAnalysisProps) {
  if (!data) return (
    <div className="flex items-center justify-center p-20 bg-slate-900/50 border border-dashed border-slate-800 rounded-xl">
      <p className="text-slate-500">No toss data available for current filters.</p>
    </div>
  );

  const { 
    decisions = [], 
    tossWinMatchWin = {}, 
    batFirstWins = {}, 
    seasonTrend = [], 
    correlationBySeason = [] 
  } = data;


  // Compute donut data
  const donutData = decisions.map((d: any) => ({
    name: d.toss_decision === 'bat' ? 'Bat First' : 'Field First',
    value: Number(d.count),
  }));

  // Toss-match correlation
  const total = Number(tossWinMatchWin?.total || 0);
  const twmw = Number(tossWinMatchWin?.toss_win_match_win || 0);
  const tossWinPct = total ? ((twmw / total) * 100).toFixed(1) : '0';

  // Bat first win rate
  const bfTotal = Number(batFirstWins?.total || 0);
  const bfWins = Number(batFirstWins?.bat_first_wins || 0);
  const batFirstPct = bfTotal ? ((bfWins / bfTotal) * 100).toFixed(1) : '0';
  const fieldFirstPct = bfTotal ? (((bfTotal - bfWins) / bfTotal) * 100).toFixed(1) : '0';

  // Season correlation data
  const correlationData = correlationBySeason.map((s: any) => ({
    season: String(s.season),
    winPct: Number(s.total) > 0 ? Math.round((Number(s.wins) / Number(s.total)) * 100) : 0,
  }));

  // Season trend data
  const trendData = seasonTrend.map((s: any) => ({
    season: String(s.season),
    'Bat First': Number(s.bat_first),
    'Field First': Number(s.field_first),
  }));

  return (
    <div className="space-y-6">
      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <CardContent className="pt-6 text-center">
            <Coins className="mx-auto text-green-400 mb-2" size={28} />
            <div className="text-3xl font-black text-green-400">{tossWinPct}%</div>
            <p className="text-slate-400 text-sm mt-1">Toss Winner Won Match</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <CardContent className="pt-6 text-center">
            <Target className="mx-auto text-blue-400 mb-2" size={28} />
            <div className="text-3xl font-black text-blue-400">{batFirstPct}%</div>
            <p className="text-slate-400 text-sm mt-1">Bat First Win Rate</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
          <CardContent className="pt-6 text-center">
            <TrendingUp className="mx-auto text-orange-400 mb-2" size={28} />
            <div className="text-3xl font-black text-orange-400">{fieldFirstPct}%</div>
            <p className="text-slate-400 text-sm mt-1">Field First Win Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Toss Decision Split</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {donutData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ color: '#94a3b8', fontSize: '14px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Toss Win = Match Win per Season */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Toss Winner → Match Winner %</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={correlationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="season" tick={{ fill: '#64748b', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} domain={[0, 100]} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="winPct" name="Win %" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Toss Decision Trend */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg">Toss Decision Trend by Season</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="season" tick={{ fill: '#64748b', fontSize: 11 }} angle={-45} textAnchor="end" height={60} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ color: '#94a3b8' }} />
              <Bar dataKey="Bat First" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Field First" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
