import React from 'react';
import { X, BookOpen } from 'lucide-react';

interface CalculationExplainerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CalculationExplainerModal: React.FC<CalculationExplainerModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-navy-900 border border-navy-750 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-navy-800 bg-navy-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">NSE F&amp;O MWPL Exact Calculation Specifications</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-navy-750 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs text-slate-300">
          
          {/* Core Rule */}
          <div className="p-3.5 bg-cyan-950/30 border border-cyan-800/40 rounded-xl space-y-1">
            <div className="font-bold text-cyan-300 text-sm">
              Strict Mathematical Sequence (Reproduced from Master Excel Workbook)
            </div>
            <p className="text-slate-400 text-[11px]">
              This system follows the identical Excel logic. All matching is performed by <strong className="text-white">Column C (Scrip Name)</strong>, never by row index.
            </p>
          </div>

          {/* STEP 1 */}
          <div className="p-3.5 bg-navy-850 rounded-xl border border-navy-750 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                Step 1: Current Day Column J (MWPL Utilisation %)
              </span>
              <span className="font-mono font-bold text-cyan-400">J = (H / E) × 100</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Calculates current day MWPL utilisation percentage: Limit for Next Day (Column H) divided by MWPL (Column E) multiplied by 100.
            </p>
            <div className="p-2.5 bg-navy-950 rounded-lg font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">// Example:</span>
              <br />
              Current MWPL (E) = 57,218,515 &nbsp;|&nbsp; Current Limit (H) = 49,865,384
              <br />
              <span className="text-cyan-300 font-bold">J = (49,865,384 / 57,218,515) × 100 = 87.1490355875%</span>
            </div>
          </div>

          {/* STEP 2 */}
          <div className="p-3.5 bg-navy-850 rounded-xl border border-navy-750 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                Step 2: Column K from Previous Day
              </span>
              <span className="font-mono font-bold text-amber-400">K = Matched Previous J</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Matches the same stock across both files using <strong className="text-white">Column C (Scrip Name)</strong>. Retrieves the previous trading day's calculated Column J and places it in Current Day Column K.
            </p>
            <div className="p-2.5 bg-navy-950 rounded-lg font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">// Example:</span>
              <br />
              12 November J for 360 ONE WAM LIMITED = 87.0547426825%
              <br />
              <span className="text-amber-300 font-bold">13 November K = 12 November J = 87.0547426825%</span>
            </div>
          </div>

          {/* STEP 3 */}
          <div className="p-3.5 bg-navy-850 rounded-xl border border-navy-750 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase tracking-wider text-[11px]">
                Step 3: Column L – Overall Difference (Current - Previous)
              </span>
              <span className="font-mono font-bold text-purple-400">L = J - K</span>
            </div>
            <p className="text-slate-400 text-[11px]">
              Subtracts Previous Day K from Current Day J.
            </p>
            <div className="p-2.5 bg-navy-950 rounded-lg font-mono text-[11px] text-slate-300">
              <span className="text-slate-500">// Example:</span>
              <br />
              L = 87.1490355875 - 87.0547426825 = <span className="text-emerald-400 font-bold">+0.094292905%</span>
            </div>
          </div>

          {/* INTERPRETATION TABLE */}
          <div className="space-y-1.5">
            <div className="font-bold text-white text-[11px] uppercase tracking-wider">
              Interpretation Guide
            </div>
            <div className="overflow-hidden rounded-xl border border-navy-800">
              <table className="w-full text-left font-sans text-xs">
                <thead>
                  <tr className="bg-navy-950 text-slate-400 border-b border-navy-800 text-[10px] uppercase">
                    <th className="py-2 px-3">Condition</th>
                    <th className="py-2 px-3">Formula L = J - K</th>
                    <th className="py-2 px-3">Utilisation Status</th>
                    <th className="py-2 px-3">Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-800/60 font-mono text-[11px]">
                  <tr>
                    <td className="py-2 px-3 text-emerald-400 font-sans font-semibold">L is Positive (&gt; 0)</td>
                    <td className="py-2 px-3 text-emerald-300">Current J &gt; Prev K</td>
                    <td className="py-2 px-3 text-emerald-400 font-sans font-bold">INCREASED Utilisation</td>
                    <td className="py-2 px-3 text-slate-400">89.50 - 85.50 = +4.00%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-rose-400 font-sans font-semibold">L is Negative (&lt; 0)</td>
                    <td className="py-2 px-3 text-rose-300">Current J &lt; Prev K</td>
                    <td className="py-2 px-3 text-rose-400 font-sans font-bold">DECREASED Utilisation</td>
                    <td className="py-2 px-3 text-slate-400">86.00 - 90.00 = -4.00%</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-slate-400 font-sans font-semibold">L is Zero (== 0)</td>
                    <td className="py-2 px-3 text-slate-300">Current J == Prev K</td>
                    <td className="py-2 px-3 text-slate-300 font-sans">UNCHANGED</td>
                    <td className="py-2 px-3 text-slate-400">75.00 - 75.00 = 0.00%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* NSE F&O Ban rules */}
          <div className="p-3 bg-rose-950/20 border border-rose-800/30 rounded-xl space-y-1">
            <div className="font-bold text-rose-400 text-xs">
              NSE F&amp;O Regulatory Market Wide Position Limit Ban Rules
            </div>
            <p className="text-slate-400 text-[11px]">
              When MWPL utilisation reaches <strong className="text-white">95% or higher</strong>, the stock is placed in the F&amp;O Ban Period by NSE (only square-off of existing positions is permitted; no fresh positions allowed). When utilisation drops <strong className="text-white">below 80%</strong>, normal trading resumes.
            </p>
          </div>

        </div>

        <div className="p-3 border-t border-navy-800 bg-navy-850 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
