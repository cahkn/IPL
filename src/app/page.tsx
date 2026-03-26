import { 
  Trophy, 
  Target, 
  Users, 
  Calendar,
  TrendingUp,
  Award
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getStats() {
  const res = await fetch('http://localhost:3000/api/stats', { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export default async function DashboardPage() {
  const stats = await getStats();

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-slate-400">Failed to load statistics. Please ensure the database is populated.</p>
      </div>
    );
  }

  const cards = [
    { title: 'Total Matches', value: stats.totalMatches, icon: Calendar, color: 'text-blue-500' },
    { title: 'Total Runs', value: stats.totalRuns.toLocaleString(), icon: Target, color: 'text-orange-500' },
    { title: 'Total Wickets', value: stats.totalWickets, icon: Trophy, color: 'text-green-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">IPL Dashboard</h1>
        <p className="text-slate-400 mt-2">Comprehensive overview of IPL statistics from 2008 to 2025.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">{card.title}</CardTitle>
                <Icon className={card.color} size={20} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{card.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <Award className="text-yellow-500" size={20} />
              Top Run Scorers (All Time)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.topBatsmen.map((player: any, index: number) => (
                <div key={player.name} className="flex items-center justify-between p-3 bg-slate-950 rounded-lg border border-slate-800/50">
                  <div className="flex items-center gap-4">
                    <span className="text-slate-500 font-mono w-4">{index + 1}</span>
                    <span className="text-slate-200 font-medium">{player.name}</span>
                  </div>
                  <span className="text-green-400 font-bold">{player.runs.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="text-blue-500" size={20} />
              Season Quick Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-2">
              {['2024', '2023', '2022', '2021', '2020', '2019'].map(season => (
                <button 
                  key={season}
                  className="px-3 py-2 bg-slate-950 border border-slate-800 rounded-md text-sm text-slate-400 hover:border-green-500 hover:text-green-400 transition-colors"
                >
                  {season}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-4 italic">
              * Click a season to filter all dashboard stats.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
