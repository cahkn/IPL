"use client";

import { useEffect, useState, useCallback } from 'react';
import { BarChart3, Coins, Zap, Brain, Trophy } from 'lucide-react';

import AnalysisFilters from '@/components/AnalysisFilters';
import TossAnalysis from '@/components/TossAnalysis';
import PowerplayAnalysis from '@/components/PowerplayAnalysis';
import TossPrediction from '@/components/TossPrediction';
import MatchResultAnalysis from '@/components/MatchResultAnalysis';
import MatchTable from '@/components/MatchTable';

const TABS = [
  { id: 'toss', label: 'Toss Analysis', icon: Coins },
  { id: 'powerplay', label: 'Powerplay (6 Overs)', icon: Zap },
  { id: 'results', label: 'Match Results', icon: Trophy },
  { id: 'prediction', label: 'Toss Prediction', icon: Brain },
] as const;

type TabId = typeof TABS[number]['id'];

export default function AnalysisPage() {
  const [activeTab, setActiveTab] = useState<TabId>('toss');
  const [filters, setFilters] = useState({ seasons: [] as string[], teams: [] as string[], venues: [] as string[] });
  const [seasons, setSeasons] = useState<string[]>([]);
  const [teams, setTeams] = useState<string[]>([]);
  const [venue, setVenue] = useState('');
  const [stage, setStage] = useState('');
  const [homeAway, setHomeAway] = useState('');

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch filter options
  useEffect(() => {
    fetch('/api/filters')
      .then(r => r.json())
      .then(setFilters)
      .catch(console.error);
  }, []);

  // Fetch analysis data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (seasons.length > 0) params.set('season', seasons.join(','));
      if (teams.length > 0) params.set('team', teams.join(','));
      if (venue) params.set('venue', venue);
      if (stage) params.set('stage', stage);
      if (homeAway) params.set('homeAway', homeAway);

      const res = await fetch(`/api/analysis?${params}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to fetch analysis:', err);
    } finally {
      setLoading(false);
    }
  }, [seasons, teams, venue, stage, homeAway]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <BarChart3 className="text-white" size={22} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Analysis Dashboard</h1>
            <p className="text-slate-400 text-sm">Win patterns, powerplay stats & predictions</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <AnalysisFilters
        seasons={filters.seasons}
        teams={filters.teams}
        venues={filters.venues}
        selectedSeasons={seasons}
        selectedTeams={teams}
        selectedVenue={venue}
        selectedStage={stage}
        selectedHomeAway={homeAway}
        onSeasonsChange={setSeasons}
        onTeamsChange={setTeams}
        onVenueChange={setVenue}
        onStageChange={setStage}
        onHomeAwayChange={setHomeAway}
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-green-600 text-white shadow-lg shadow-green-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400 text-sm">Loading analysis data...</p>
          </div>
        </div>
      ) : data ? (
        <div className="space-y-8 animate-in fade-in duration-500">
          {activeTab === 'toss' && <TossAnalysis data={data.toss} />}
          {activeTab === 'powerplay' && <PowerplayAnalysis data={data.powerplay} />}
          {activeTab === 'results' && <MatchResultAnalysis data={data.results} selectedTeam={teams.join(',')} />}
          {activeTab === 'prediction' && (
            <TossPrediction data={data.prediction} selectedVenue={venue} selectedTeam={teams[0] || ''} />
          )}

          {/* Detailed Match List - Always visible at bottom */}
          <MatchTable matches={data.matches} />
        </div>
      ) : (
        <div className="flex items-center justify-center min-h-[400px]">
          <p className="text-slate-400">Failed to load analysis data.</p>
        </div>
      )}
    </div>
  );
}

