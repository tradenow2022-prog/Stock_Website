import React, { useState } from 'react';
import { 
  TrendingUp, 
  Flame, 
  Snowflake, 
  ExternalLink
} from 'lucide-react';
import { ProcessedStockRow } from '../types';

interface TopMoversSectionProps {
  topIncreased: ProcessedStockRow[];
  topDecreased: ProcessedStockRow[];
  onSelectStock: (stock: ProcessedStockRow) => void;
}

export type TopLimit = 10 | 20 | 25 | 50 | -1;

export const TopMoversSection: React.FC<TopMoversSectionProps> = ({
  topIncreased,
  topDecreased,
  onSelectStock,
}) => {
  const [topLimit, setTopLimit] = useState<TopLimit>(25);

  const displayedIncreased = topLimit === -1 ? topIncreased : topIncreased.slice(0, topLimit);
  const displayedDecreased = topLimit === -1 ? topDecreased : topDecreased.slice(0, topLimit);

  return (
    <div className="bg-navy-900/90 border border-navy-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm space-y-4">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-navy-800 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-600/30 to-rose-600/30 border border-navy-700">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Top MWPL Movers &amp; Momentum Leaders
            </h3>
            <p className="text-xs text-slate-400">
              Ranked by change in MWPL utilisation percentage: <span className="text-cyan-300 font-mono">Difference L = Current (J) - Previous (K)</span>
            </p>
          </div>
        </div>

        {/* Top N Selector Controls */}
        <div className="flex items-center gap-1.5 bg-navy-850 p-1 rounded-xl border border-navy-750">
          <span className="text-[11px] text-slate-400 font-medium px-2">Show:</span>
          {([10, 20, 25, 50, -1] as TopLimit[]).map((limit) => (
            <button
              key={limit}
              onClick={() => setTopLimit(limit)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold font-mono transition-all ${
                topLimit === limit
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-950/50'
                  : 'text-slate-400 hover:text-white hover:bg-navy-750'
              }`}
            >
              {limit === -1 ? 'All' : `Top ${limit}`}
            </button>
          ))}
        </div>
      </div>

      {/* Side-by-Side Top Movers Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        
        {/* PANEL 1: Top Increased MWPL Utilisation (L > 0) */}
        <div className="bg-navy-950/70 border border-emerald-950/80 rounded-xl overflow-hidden flex flex-col">
          <div className="p-3 bg-emerald-950/40 border-b border-emerald-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                Top {topLimit === -1 ? displayedIncreased.length : Math.min(topLimit, displayedIncreased.length)} Increased MWPL Utilisation (L &gt; 0)
              </span>
            </div>
            <span className="text-[10px] text-emerald-400/80 font-mono">
              Total Increased: {topIncreased.length}
            </span>
          </div>

          <div className="overflow-y-auto max-h-[460px] divide-y divide-navy-850/80">
            {displayedIncreased.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No stocks with increased MWPL utilisation found.
              </div>
            ) : (
              displayedIncreased.map((stock, idx) => (
                <div
                  key={stock.id}
                  onClick={() => onSelectStock(stock)}
                  className="p-2.5 hover:bg-emerald-950/20 cursor-pointer transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right font-mono text-xs font-bold text-slate-500 group-hover:text-emerald-400">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white group-hover:text-emerald-300 font-mono">
                          {stock.symbol}
                        </span>
                        {stock.banCategory === 'IN_BAN' && (
                          <span className="text-[9px] px-1 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            BAN
                          </span>
                        )}
                        {stock.banCategory === 'BAN_ALERT' && (
                          <span className="text-[9px] px-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            WATCH
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {stock.scripName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Prev {stock.previousJ !== null ? `${stock.previousJ.toFixed(1)}%` : '—'} ➔{' '}
                        <span className="text-white font-bold">
                          {stock.currentJ !== null ? `${stock.currentJ.toFixed(1)}%` : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-[70px]">
                      <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                        +{stock.differenceL !== null ? stock.differenceL.toFixed(2) : '0.00'}%
                      </span>
                    </div>

                    <ExternalLink className="h-3.5 w-3.5 text-slate-600 group-hover:text-emerald-400 transition-colors" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* PANEL 2: Top Decreased MWPL Utilisation (L < 0) */}
        <div className="bg-navy-950/70 border border-rose-950/80 rounded-xl overflow-hidden flex flex-col">
          <div className="p-3 bg-rose-950/40 border-b border-rose-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Snowflake className="h-4 w-4 text-rose-400" />
              <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                Top {topLimit === -1 ? displayedDecreased.length : Math.min(topLimit, displayedDecreased.length)} Decreased MWPL Utilisation (L &lt; 0)
              </span>
            </div>
            <span className="text-[10px] text-rose-400/80 font-mono">
              Total Decreased: {topDecreased.length}
            </span>
          </div>

          <div className="overflow-y-auto max-h-[460px] divide-y divide-navy-850/80">
            {displayedDecreased.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No stocks with decreased MWPL utilisation found.
              </div>
            ) : (
              displayedDecreased.map((stock, idx) => (
                <div
                  key={stock.id}
                  onClick={() => onSelectStock(stock)}
                  className="p-2.5 hover:bg-rose-950/20 cursor-pointer transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-right font-mono text-xs font-bold text-slate-500 group-hover:text-rose-400">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white group-hover:text-rose-300 font-mono">
                          {stock.symbol}
                        </span>
                        {stock.banCategory === 'IN_BAN' && (
                          <span className="text-[9px] px-1 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            BAN
                          </span>
                        )}
                        {stock.banCategory === 'BAN_ALERT' && (
                          <span className="text-[9px] px-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            WATCH
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {stock.scripName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Prev {stock.previousJ !== null ? `${stock.previousJ.toFixed(1)}%` : '—'} ➔{' '}
                        <span className="text-white font-bold">
                          {stock.currentJ !== null ? `${stock.currentJ.toFixed(1)}%` : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="min-w-[70px]">
                      <span className="text-xs font-bold font-mono text-rose-400 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-800/50">
                        {stock.differenceL !== null ? stock.differenceL.toFixed(2) : '0.00'}%
                      </span>
                    </div>

                    <ExternalLink className="h-3.5 w-3.5 text-slate-600 group-hover:text-rose-400 transition-colors" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
