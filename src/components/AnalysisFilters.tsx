import { ChevronDown, Check, Filter, X, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect } from 'react';

interface FiltersProps {
  seasons: string[];
  teams: string[];
  venues: string[];
  selectedSeasons: string[];
  selectedTeams: string[];
  selectedVenue: string;
  selectedStage: string;
  selectedHomeAway: string;
  onSeasonsChange: (v: string[]) => void;
  onTeamsChange: (v: string[]) => void;
  onVenueChange: (v: string) => void;
  onStageChange: (v: string) => void;
  onHomeAwayChange: (v: string) => void;
}


function MultiSelect({ 
  label, 
  options, 
  selected, 
  onChange, 
  icon: Icon 
}: { 
  label: string; 
  options: string[]; 
  selected: string[]; 
  onChange: (v: string[]) => void;
  icon: any;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter(s => s !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg hover:border-slate-600 transition-all min-w-[180px]",
          selected.length > 0 && "border-green-500/50 bg-green-500/5"
        )}
      >
        <Icon size={16} className={selected.length > 0 ? "text-green-400" : "text-slate-500"} />
        <span className="flex-1 text-left truncate">
          {selected.length === 0 ? label : `${selected.length} ${label}s`}
        </span>
        <ChevronDown size={14} className={cn("transition-transform", isOpen && "rotate-180")} />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 animate-in fade-in zoom-in duration-150">
          <div className="flex items-center justify-between p-2 pb-1 border-b border-slate-800 mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}s</span>
            {selected.length > 0 && (
              <button 
                onClick={() => onChange([])}
                className="text-[10px] text-red-400 hover:text-red-300 font-bold"
              >
                Clear
              </button>
            )}
          </div>
          <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-0.5">
            {options.map(opt => (
              <button
                key={opt}
                onClick={() => toggleOption(opt)}
                className={cn(
                  "w-full flex items-center justify-between p-2 rounded-lg text-sm text-left transition-colors",
                  selected.includes(opt) 
                    ? "bg-green-500/10 text-green-400" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                )}
              >
                <span className="truncate pr-2">{opt}</span>
                {selected.includes(opt) && <Check size={14} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AnalysisFilters({
  seasons, teams, venues,
  selectedSeasons, selectedTeams, selectedVenue,
  selectedStage, selectedHomeAway,
  onSeasonsChange, onTeamsChange, onVenueChange,
  onStageChange, onHomeAwayChange
}: FiltersProps) {
  const selectClass = `
    appearance-none bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg
    px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-green-500/50 focus:border-green-500
    transition-all cursor-pointer hover:border-slate-600 min-w-[160px]
  `;

  return (
    <div className="flex flex-wrap gap-3 p-4 bg-slate-900/50 border border-slate-800 rounded-xl backdrop-blur-sm">
      <MultiSelect 
        label="Season" 
        options={seasons} 
        selected={selectedSeasons} 
        onChange={onSeasonsChange} 
        icon={Filter}
      />

      <MultiSelect 
        label="Team" 
        options={teams} 
        selected={selectedTeams} 
        onChange={onTeamsChange} 
        icon={Trophy}
      />

      <div className="relative">
        <select
          value={selectedVenue}
          onChange={(e) => onVenueChange(e.target.value)}
          className={selectClass}
        >
          <option value="">All Venues</option>
          {venues.map(v => <option key={v} value={v}>{v}</option>)}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
      </div>

      <div className="h-10 w-px bg-slate-800 hidden lg:block mx-1" />

      {/* Specialized Filters */}
      <div className="relative">
        <select
          value={selectedStage}
          onChange={(e) => onStageChange(e.target.value)}
          className={cn(selectClass, "border-green-500/30 bg-green-500/5")}
        >
          <option value="">All Match Stages</option>
          <option value="first10">First 10 Games (Season)</option>
          <option value="last10">Last 10 Games (Season)</option>
          <option value="pressure">Qualification Pressure</option>
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
      </div>

      <div className="relative">
        <select
          value={selectedHomeAway}
          onChange={(e) => onHomeAwayChange(e.target.value)}
          disabled={selectedTeams.length !== 1}
          className={cn(selectClass, "border-blue-500/30 bg-blue-500/5 disabled:opacity-30 disabled:cursor-not-allowed")}
        >
          <option value="">Home & Away</option>
          <option value="home">Home Only</option>
          <option value="away">Away Only</option>
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={16} />
      </div>

      {(selectedSeasons.length > 0 || selectedTeams.length > 0 || selectedVenue || selectedStage || (selectedHomeAway && selectedTeams.length === 1)) && (
        <button
          onClick={() => { 
            onSeasonsChange([]); onTeamsChange([]); onVenueChange(''); 
            onStageChange(''); onHomeAwayChange('');
          }}
          className="px-4 py-2.5 text-sm text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/10 transition-colors ml-auto"
        >
          <X className="inline-block mr-1" size={14} /> Clear
        </button>
      )}
    </div>
  );
}


