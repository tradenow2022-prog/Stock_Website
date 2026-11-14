import React from 'react';
import { ShieldAlert, AlertTriangle } from 'lucide-react';
import { ProcessedStockRow } from '../types';

interface BanWatchSectionProps {
  stocks: ProcessedStockRow[];
  onSelectStock: (stock: ProcessedStockRow) => void;
  onFilterBan: (filter: string) => void;
}

export const BanWatchSection: React.FC<BanWatchSectionProps> = ({
  stocks,
  onSelectStock,
  onFilterBan,
}) => {
  const inBanStocks = stocks.filter((s) => s.banCategory === 'IN_BAN');
  const alertStocks = stocks.filter((s) => s.banCategory === 'BAN_ALERT');

  if (inBanStocks.length === 0 && alertStocks.length === 0) {
    return null;
  }

  return (
    <div className="bg-navy-900/90 border border-navy-800 rounded-2xl p-4 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3 mb-3 border-b border-navy-800 gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              NSE F&O Ban Radar &amp; High Utilisation Watch
            </h3>
            <p className="text-[11px] text-slate-400">
              Derivatives trigger Ban period when MWPL utilisation reaches <span className="text-rose-400 font-semibold font-mono">≥ 95%</span>. Normalises when &lt; 80%.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {inBanStocks.length > 0 && (
            <button
              onClick={() => onFilterBan('IN_BAN')}
              className="px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-700/60 text-rose-300 text-xs font-semibold hover:bg-rose-900/60 transition-colors flex items-center gap-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <span>{inBanStocks.length} In Ban (≥ 95%)</span>
            </button>
          )}

          {alertStocks.length > 0 && (
            <button
              onClick={() => onFilterBan('BAN_ALERT')}
              className="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-700/60 text-amber-300 text-xs font-semibold hover:bg-amber-900/60 transition-colors flex items-center gap-1.5"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              <span>{alertStocks.length} Ban Alert (85-95%)</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of high risk stocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[...inBanStocks, ...alertStocks].slice(0, 8).map((stock) => {
          const isBan = stock.banCategory === 'IN_BAN';
          return (
            <div
              key={stock.id}
              onClick={() => onSelectStock(stock)}
              className={`p-3 rounded-xl border cursor-pointer transition-all hover:scale-[1.01] ${
                isBan
                  ? 'bg-rose-950/30 border-rose-800/60 hover:border-rose-500'
                  : 'bg-amber-950/20 border-amber-850/60 hover:border-amber-500'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-white">
                  {stock.symbol}
                </span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    isBan
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {isBan ? 'BAN PERIOD' : 'WATCH'}
                </span>
              </div>

              <div className="mt-1 text-xs text-slate-300 truncate font-medium">
                {stock.scripName}
              </div>

              <div className="mt-2.5 flex items-end justify-between">
                <div>
                  <div className="text-[10px] text-slate-400">Current MWPL (J)</div>
                  <div
                    className={`text-sm font-bold font-mono ${
                      isBan ? 'text-rose-400' : 'text-amber-400'
                    }`}
                  >
                    {stock.currentJ !== null ? `${stock.currentJ.toFixed(2)}%` : 'N/A'}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] text-slate-400">Diff (L = J - K)</div>
                  <div
                    className={`text-xs font-mono font-medium ${
                      stock.differenceL !== null && stock.differenceL > 0
                        ? 'text-emerald-400'
                        : stock.differenceL !== null && stock.differenceL < 0
                        ? 'text-rose-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {stock.differenceL !== null
                      ? stock.differenceL > 0
                        ? `+${stock.differenceL.toFixed(2)}%`
                        : `${stock.differenceL.toFixed(2)}%`
                      : 'N/A'}
                  </div>
                </div>
              </div>

              {/* Progress Bar to 95% threshold */}
              <div className="mt-2 w-full bg-navy-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className={`h-1.5 rounded-full ${
                    isBan ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${Math.min(stock.currentJ || 0, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
