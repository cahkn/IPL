"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Brain, MapPin, Trophy } from 'lucide-react';

interface PredictionProps {
  data: {
    venueInsights: any[];
    teamTossRecord: any[];
  };
  selectedVenue: string;
  selectedTeam: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-xl">
        <p className="text-slate-300 text-sm font-medium mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-sm" style={{ color: p.color }}>
            {p.name}: <span className="font-bold">{p.value}%</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function TossPrediction({ data, selectedVenue, selectedTeam }: PredictionProps) {
  if (!data) return (
    <div className="flex items-center justify-center p-20 bg-slate-900/50 border border-dashed border-slate-800 rounded-xl">
      <p className="text-slate-500">No prediction data available for current filters.</p>
    </div>
  );

  const { venueInsights = [], teamTossRecord = [] } = data;


  // Get best prediction for displayed venues
  const venueData = venueInsights.map((v: any) => {
    const batTotal = Number(v.bat_first_total) || 0;
    const batWins = Number(v.bat_first_toss_wins) || 0;
    const fieldTotal = Number(v.field_first_total) || 0;
    const fieldWins = Number(v.field_first_toss_wins) || 0;
    const batWinPct = batTotal > 0 ? Math.round((batWins / batTotal) * 100) : 0;
    const fieldWinPct = fieldTotal > 0 ? Math.round((fieldWins / fieldTotal) * 100) : 0;
    const recommendation = batWinPct > fieldWinPct ? 'Bat First' : 'Field First';
    const confidence = Math.abs(batWinPct - fieldWinPct);
    return {
      venue: String(v.venue).substring(0, 35),
      fullVenue: String(v.venue),
      batWinPct,
      fieldWinPct,
      recommendation,
      confidence,
      totalMatches: Number(v.total_matches),
    };
  });

  // Team toss chart data
  const tossRecordData = teamTossRecord.slice(0, 10).map((t: any) => ({
    team: String(t.team).substring(0, 20),
    'Toss Wins': Number(t.toss_wins),
  }));

  // Featured prediction (top venue or selected)
  const featured = venueData[0];

  return (
    <div className="space-y-6">
      {/* Prediction Hero */}
      {featured && (
        <Card className="bg-gradient-to-r from-slate-900 via-slate-900 to-green-900/20 border-green-500/20 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <CardContent className="pt-8 pb-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Brain className="text-green-400" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Toss Prediction</h3>
                <p className="text-slate-400 text-sm mt-1">
                  Based on historical data at {featured.fullVenue}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50">
                <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">Recommendation</p>
                <p className="text-2xl font-black text-green-400">{featured.recommendation}</p>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50">
                <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">Confidence</p>
                <div className="flex items-end gap-2">
                  <p className="text-2xl font-black text-white">{featured.confidence}%</p>
                  <p className="text-xs text-slate-500 mb-1">edge</p>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                  <div
                    className="h-2 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(featured.confidence * 2, 100)}%`,
                      background: featured.confidence > 15 ? '#22c55e' : featured.confidence > 5 ? '#f59e0b' : '#ef4444'
                    }}
                  />
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50">
                <p className="text-xs text-slate-500 uppercase font-bold tracking-widest mb-2">Sample Size</p>
                <p className="text-2xl font-black text-white">{featured.totalMatches}</p>
                <p className="text-xs text-slate-500 mt-1">matches at this venue</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Venue Insights Table */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MapPin className="text-blue-400" size={20} />
              Venue-wise Decision Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="text-left py-2 px-2 text-slate-500 font-medium">Venue</th>
                    <th className="text-center py-2 px-2 text-blue-400 font-medium">Bat %</th>
                    <th className="text-center py-2 px-2 text-green-400 font-medium">Field %</th>
                    <th className="text-center py-2 px-2 text-slate-500 font-medium">Best</th>
                  </tr>
                </thead>
                <tbody>
                  {venueData.map((v, i) => (
                    <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <td className="py-2.5 px-2 text-slate-300 text-xs">{v.venue}</td>
                      <td className="py-2.5 px-2 text-center text-blue-300 font-mono">{v.batWinPct}%</td>
                      <td className="py-2.5 px-2 text-center text-green-300 font-mono">{v.fieldWinPct}%</td>
                      <td className="py-2.5 px-2 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          v.recommendation === 'Bat First' ? 'bg-blue-500/20 text-blue-300' : 'bg-green-500/20 text-green-300'
                        }`}>
                          {v.recommendation === 'Bat First' ? '🏏 Bat' : '🎯 Field'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Team Toss Record */}
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Trophy className="text-yellow-400" size={20} />
              Team Toss Win Record
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={tossRecordData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis type="category" dataKey="team" tick={{ fill: '#94a3b8', fontSize: 11 }} width={140} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="Toss Wins" radius={[0, 4, 4, 0]}>
                  {tossRecordData.map((_, index) => (
                    <Cell key={index} fill={index === 0 ? '#f59e0b' : index === 1 ? '#94a3b8' : index === 2 ? '#cd7f32' : '#3b82f6'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
