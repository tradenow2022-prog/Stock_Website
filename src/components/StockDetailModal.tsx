import React from 'react';
import { 
  X, 
  Calculator, 
  ShieldAlert, 
  Calendar
} from 'lucide-react';
import { ProcessedStockRow } from '../types';

interface StockDetailModalProps {
  stock: ProcessedStockRow | null;
  onClose: () => void;
}

export const StockDetailModal: React.FC<StockDetailModalProps> = ({
  stock,
  onClose,
}) => {
  if (!stock) return null;

  const isIncreased = stock.status === 'INCREASED';
  const isDecreased = stock.status === 'DECREASED';
  const isUnchanged = stock.status === 'UNCHANGED';
  const isBan = stock.banCategory === 'IN_BAN';
  const isAlert = stock.banCategory === 'BAN_ALERT';

  const formatNumber = (num: number | null | undefined): string => {
    if (num === null || num === undefined) return '—';
    return num.toLocaleString('en-IN');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-navy-900 border border-navy-750 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-navy-800 bg-navy-850/80 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-bold font-mono text-cyan-400">
                {stock.symbol}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-navy-750 text-slate-400 font-mono">
                {stock.isin}
              </span>
              {isBan && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40">
                  IN BAN PERIOD (≥95%)
                </span>
              )}
              {isAlert && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  BAN ALERT (&gt;85%)
                </span>
              )}
            </div>
            <h2 className="text-sm font-semibold text-white mt-1">
              {stock.scripName}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-750 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs text-slate-300">
          
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-navy-850 border border-navy-750">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Current MWPL % (J)</div>
              <div className="mt-1 text-lg font-bold font-mono text-cyan-300">
                {stock.currentJ !== null ? `${stock.currentJ.toFixed(2)}%` : 'N/A'}
              </div>
              <div className="text-[10px] text-slate-500 font-mono truncate">
                Full: {stock.currentJ !== null ? stock.currentJ : '—'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-navy-850 border border-navy-750">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Previous MWPL % (K)</div>
              <div className="mt-1 text-lg font-bold font-mono text-amber-300">
                {stock.previousJ !== null ? `${stock.previousJ.toFixed(2)}%` : 'Unmatched'}
              </div>
              <div className="text-[10px] text-slate-500 font-mono truncate">
                Full: {stock.previousJ !== null ? stock.previousJ : '—'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-navy-850 border border-navy-750">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Difference L (J - K)</div>
              <div className={`mt-1 text-lg font-bold font-mono ${
                isIncreased ? 'text-emerald-400' : isDecreased ? 'text-rose-400' : 'text-slate-300'
              }`}>
                {stock.differenceL !== null ? (
                  stock.differenceL > 0 ? `+${stock.differenceL.toFixed(2)}%` : `${stock.differenceL.toFixed(2)}%`
                ) : 'N/A'}
              </div>
              <div className="text-[10px] text-slate-500 font-mono truncate">
                Full: {stock.differenceL !== null ? stock.differenceL : '—'}
              </div>
            </div>
          </div>

          {/* F&O MWPL Ban Meter */}
          <div className="p-4 rounded-xl bg-navy-850/70 border border-navy-750">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-cyan-400" />
                MWPL Utilisation &amp; Ban Proximity
              </span>
              <span className="font-mono font-bold text-cyan-300">
                {stock.currentJ !== null ? `${stock.currentJ.toFixed(2)}%` : '—'}
              </span>
            </div>

            <div className="relative w-full h-3 bg-navy-950 rounded-full overflow-hidden border border-navy-750">
              {/* Alert line at 85% */}
              <div className="absolute top-0 bottom-0 left-[85%] w-0.5 bg-amber-500/80 z-10" title="85% Ban Alert Line" />
              {/* Ban line at 95% */}
              <div className="absolute top-0 bottom-0 left-[95%] w-0.5 bg-rose-500 z-10" title="95% F&O Ban Line" />

              <div 
                className={`h-full transition-all duration-500 ${
                  isBan ? 'bg-gradient-to-r from-amber-500 to-rose-600' : isAlert ? 'bg-amber-500' : 'bg-cyan-500'
                }`}
                style={{ width: `${Math.min(stock.currentJ || 0, 100)}%` }}
              />
            </div>

            <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
              <span>0% Safe</span>
              <span>80% Exit Ban</span>
              <span className="text-amber-400">85% Alert</span>
              <span className="text-rose-400">95% BAN</span>
              <span>100% Limit</span>
            </div>
          </div>

          {/* Step-by-Step Calculation Breakdown */}
          <div className="p-4 rounded-xl bg-navy-950 border border-navy-800 space-y-3 font-mono">
            <div className="text-xs uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-2 font-sans">
              <Calculator className="h-4 w-4" />
              Official NSE Calculation Breakdown
            </div>

            {/* STEP 1 */}
            <div className="p-3 rounded-lg bg-navy-900 border border-navy-800 space-y-1">
              <div className="text-[11px] font-bold text-white flex items-center justify-between">
                <span>STEP 1: Calculate Current Day Column J</span>
                <span className="text-cyan-400">J = (H / E) × 100</span>
              </div>
              <div className="text-slate-400 text-[11px]">
                Limit for Next Day (H) = <span className="text-white">{formatNumber(stock.limitForNextDay)}</span>
                <br />
                Market Wide Position Limit (E) = <span className="text-white">{formatNumber(stock.mwpl)}</span>
              </div>
              <div className="text-cyan-300 font-bold text-xs pt-1 border-t border-navy-800">
                J = ({stock.limitForNextDay} / {stock.mwpl}) × 100 = {stock.currentJ !== null ? stock.currentJ : 'N/A'}%
              </div>
            </div>

            {/* STEP 2 */}
            <div className="p-3 rounded-lg bg-navy-900 border border-navy-800 space-y-1">
              <div className="text-[11px] font-bold text-white flex items-center justify-between">
                <span>STEP 2: Retrieve Previous Day Matched J (Column K)</span>
                <span className="text-amber-400">Matched by Scrip Name</span>
              </div>
              <div className="text-slate-400 text-[11px]">
                Scrip matched: <span className="text-white font-sans">{stock.scripName}</span>
                <br />
                Previous trading day calculated J = <span className="text-amber-300">{stock.previousJ !== null ? stock.previousJ : 'Unmatched'}</span>
              </div>
              <div className="text-amber-300 font-bold text-xs pt-1 border-t border-navy-800">
                Current Day K = {stock.previousJ !== null ? stock.previousJ : 'N/A'}%
              </div>
            </div>

            {/* STEP 3 */}
            <div className="p-3 rounded-lg bg-navy-900 border border-navy-800 space-y-1">
              <div className="text-[11px] font-bold text-white flex items-center justify-between">
                <span>STEP 3: Overall Difference Column L (Current - Previous)</span>
                <span className="text-purple-400">L = J - K</span>
              </div>
              <div className="text-slate-400 text-[11px]">
                J ({stock.currentJ !== null ? stock.currentJ : '—'}) - K ({stock.previousJ !== null ? stock.previousJ : '—'})
              </div>
              <div className={`font-bold text-xs pt-1 border-t border-navy-800 ${
                isIncreased ? 'text-emerald-400' : isDecreased ? 'text-rose-400' : 'text-slate-300'
              }`}>
                L = {stock.differenceL !== null ? (stock.differenceL > 0 ? `+${stock.differenceL}` : stock.differenceL) : 'N/A'}%
              </div>
              <div className="text-[11px] text-slate-300 font-sans pt-1">
                {isIncreased && (
                  <span className="text-emerald-400 font-semibold">
                    Interpretation: L is positive (+{stock.differenceL?.toFixed(4)}) ➔ MWPL utilisation INCREASED by {stock.differenceL?.toFixed(4)}% points.
                  </span>
                )}
                {isDecreased && (
                  <span className="text-rose-400 font-semibold">
                    Interpretation: L is negative ({stock.differenceL?.toFixed(4)}) ➔ MWPL utilisation DECREASED by {Math.abs(stock.differenceL || 0).toFixed(4)}% points.
                  </span>
                )}
                {isUnchanged && (
                  <span className="text-slate-400">
                    Interpretation: L is zero ➔ Utilisation is UNCHANGED.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Full Side-by-Side Comparison Table */}
          <div className="space-y-2">
            <h4 className="font-semibold text-white font-sans text-xs flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Day-by-Day NSE Source Data Comparison
            </h4>
            
            <div className="overflow-hidden rounded-xl border border-navy-800">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="bg-navy-950 text-slate-400 border-b border-navy-800 text-[10px] uppercase">
                    <th className="py-2 px-3 font-sans">Field</th>
                    <th className="py-2 px-3 text-right">Previous Day ({stock.previousDate || 'N/A'})</th>
                    <th className="py-2 px-3 text-right">Current Day ({stock.currentDate})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60">
                  <tr>
                    <td className="py-2 px-3 font-sans text-slate-400">MWPL (Col E)</td>
                    <td className="py-2 px-3 text-right text-slate-300">
                      {formatNumber(stock.previousRecord?.mwpl)}
                    </td>
                    <td className="py-2 px-3 text-right text-cyan-300 font-semibold">
                      {formatNumber(stock.mwpl)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-sans text-slate-400">Limit Next Day (Col H)</td>
                    <td className="py-2 px-3 text-right text-slate-300">
                      {formatNumber(stock.previousRecord?.limitForNextDay)}
                    </td>
                    <td className="py-2 px-3 text-right text-cyan-300 font-semibold">
                      {formatNumber(stock.limitForNextDay)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-sans text-slate-400">Open Interest (Col F)</td>
                    <td className="py-2 px-3 text-right text-slate-400">
                      {formatNumber(stock.previousRecord?.openInterest)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-300">
                      {formatNumber(stock.openInterest)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-sans text-slate-400">Future Equiv OI (Col G)</td>
                    <td className="py-2 px-3 text-right text-slate-400">
                      {formatNumber(stock.previousRecord?.futureEquivalentOI)}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-300">
                      {formatNumber(stock.futureEquivalentOI)}
                    </td>
                  </tr>
                  <tr className="bg-navy-850/40">
                    <td className="py-2 px-3 font-sans font-bold text-white">MWPL Utilisation %</td>
                    <td className="py-2 px-3 text-right font-bold text-amber-400">
                      {stock.previousJ !== null ? `${stock.previousJ.toFixed(4)}%` : '—'}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-cyan-400">
                      {stock.currentJ !== null ? `${stock.currentJ.toFixed(4)}%` : '—'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-navy-800 bg-navy-850/80 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-navy-750 hover:bg-navy-700 text-white text-xs font-semibold transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
