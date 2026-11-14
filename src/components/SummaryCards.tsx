import React from 'react';
import { 
  BarChart3, 
  CheckCheck, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  Percent, 
  Scale
} from 'lucide-react';
import { ComparisonSummary } from '../types';

interface SummaryCardsProps {
  summary: ComparisonSummary;
  selectedFilter: string;
  onSelectFilter: (filter: string) => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  selectedFilter,
  onSelectFilter,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs uppercase font-bold tracking-wider text-slate-400 flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-cyan-400" />
          Market Position Metrics
        </h2>
        <span className="text-[11px] text-slate-500 font-mono">
          Click any card to filter stocks
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        
        {/* 1. Total Stocks */}
        <button
          onClick={() => onSelectFilter('ALL')}
          className={`text-left p-3.5 rounded-xl border transition-all ${
            selectedFilter === 'ALL'
              ? 'bg-navy-800 border-cyan-500 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-500'
              : 'bg-navy-900/90 border-navy-800 hover:border-navy-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight">Total Stocks</span>
            <BarChart3 className="h-4 w-4 text-slate-500" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-white">
            {summary.totalCurrentStocks}
          </div>
          <div className="mt-1 text-[10px] text-slate-400 truncate">
            Current Day File
          </div>
        </button>

        {/* 2. Successfully Matched */}
        <button
          onClick={() => onSelectFilter('MATCHED')}
          className={`text-left p-3.5 rounded-xl border transition-all ${
            selectedFilter === 'MATCHED'
              ? 'bg-navy-800 border-blue-500 shadow-md ring-1 ring-blue-500'
              : 'bg-navy-900/90 border-navy-800 hover:border-navy-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight">Matched</span>
            <CheckCheck className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-blue-400">
            {summary.matchedCount}
          </div>
          <div className="mt-1 text-[10px] text-slate-400 truncate">
            Matched by Scrip Name
          </div>
        </button>

        {/* 3. Increased Utilisation (L < 0) */}
        <button
          onClick={() => onSelectFilter('INCREASED')}
          className={`text-left p-3.5 rounded-xl border transition-all ${
            selectedFilter === 'INCREASED'
              ? 'bg-navy-800 border-emerald-500 shadow-md ring-1 ring-emerald-500'
              : 'bg-navy-900/90 border-navy-800 hover:border-navy-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight text-emerald-400">
              Increased
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-emerald-400">
            {summary.increasedCount}
          </div>
          <div className="mt-1 text-[10px] text-emerald-500/80 truncate font-mono">
            MWPL % Up (L &gt; 0)
          </div>
        </button>

        {/* 4. Decreased Utilisation (L < 0) */}
        <button
          onClick={() => onSelectFilter('DECREASED')}
          className={`text-left p-3.5 rounded-xl border transition-all ${
            selectedFilter === 'DECREASED'
              ? 'bg-navy-800 border-rose-500 shadow-md ring-1 ring-rose-500'
              : 'bg-navy-900/90 border-navy-800 hover:border-navy-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight text-rose-400">
              Decreased
            </span>
            <TrendingDown className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-rose-400">
            {summary.decreasedCount}
          </div>
          <div className="mt-1 text-[10px] text-rose-500/80 truncate font-mono">
            MWPL % Down (L &lt; 0)
          </div>
        </button>

        {/* 5. Unchanged Utilisation (L = 0) */}
        <button
          onClick={() => onSelectFilter('UNCHANGED')}
          className={`text-left p-3.5 rounded-xl border transition-all ${
            selectedFilter === 'UNCHANGED'
              ? 'bg-navy-800 border-slate-400 shadow-md ring-1 ring-slate-400'
              : 'bg-navy-900/90 border-navy-800 hover:border-navy-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight">Unchanged</span>
            <Minus className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-slate-300">
            {summary.unchangedCount}
          </div>
          <div className="mt-1 text-[10px] text-slate-400 truncate font-mono">
            Delta = 0.00%
          </div>
        </button>

        {/* 6. Missing Comparisons */}
        <button
          onClick={() => onSelectFilter('UNMATCHED')}
          className={`text-left p-3.5 rounded-xl border transition-all ${
            selectedFilter === 'UNMATCHED'
              ? 'bg-navy-800 border-amber-500 shadow-md ring-1 ring-amber-500'
              : 'bg-navy-900/90 border-navy-800 hover:border-navy-700'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight text-amber-400">
              Missing
            </span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-amber-400">
            {summary.missingCount}
          </div>
          <div className="mt-1 text-[10px] text-slate-400 truncate">
            New / Unmatched
          </div>
        </button>

        {/* 7. Avg Current MWPL Utilisation */}
        <div className="p-3.5 rounded-xl bg-navy-900/90 border border-navy-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight">Avg MWPL %</span>
            <Percent className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-xl font-bold font-mono text-cyan-300">
            {summary.avgCurrentMWPLPercent.toFixed(2)}%
          </div>
          <div className="mt-1 text-[10px] text-slate-400 truncate">
            Current Day Avg (J)
          </div>
        </div>

        {/* 8. Avg Difference (L = J - K) */}
        <div className="p-3.5 rounded-xl bg-navy-900/90 border border-navy-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-medium uppercase tracking-tight">Avg Diff (L)</span>
            <Scale className="h-4 w-4 text-purple-400" />
          </div>
          <div className={`mt-2 text-xl font-bold font-mono ${
            summary.avgDifference > 0 ? 'text-emerald-400' : summary.avgDifference < 0 ? 'text-rose-400' : 'text-slate-300'
          }`}>
            {summary.avgDifference > 0 ? `+${summary.avgDifference.toFixed(2)}` : summary.avgDifference.toFixed(2)}%
          </div>
          <div className="mt-1 text-[10px] text-slate-400 truncate font-mono">
            Avg (J - K)
          </div>
        </div>

      </div>
    </div>
  );
};
