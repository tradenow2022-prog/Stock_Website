import React from 'react';
import { X, ShieldAlert, AlertTriangle, CheckCircle, Info, FileSpreadsheet } from 'lucide-react';
import { ProcessedStockRow } from '../types';

interface AuditDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  warnings: string[];
  mismatches: string[];
  stocksWithErrors: ProcessedStockRow[];
  unmatchedStocks: ProcessedStockRow[];
}

export const AuditDrawer: React.FC<AuditDrawerProps> = ({
  isOpen,
  onClose,
  warnings,
  mismatches,
  stocksWithErrors,
  unmatchedStocks,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-navy-900 border border-navy-750 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-navy-800 bg-navy-850 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Data Quality &amp; Matching Audit</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-navy-750 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          
          {/* General warnings */}
          {warnings.length > 0 && (
            <div className="p-3 bg-amber-950/20 border border-amber-800/40 rounded-xl space-y-1.5">
              <div className="font-semibold text-amber-400 flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" />
                Parsing Warnings ({warnings.length})
              </div>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Symbol Mismatches */}
          {mismatches.length > 0 && (
            <div className="p-3 bg-rose-950/20 border border-rose-800/40 rounded-xl space-y-1.5">
              <div className="font-semibold text-rose-400 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4" />
                Symbol Mismatch Validation ({mismatches.length})
              </div>
              <p className="text-slate-400 text-[11px]">
                Matched by Scrip Name (Column C), but NSE Symbol (Column D) differed between files:
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-300">
                {mismatches.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Non-Numeric / Error Cells (e.g. "No Fresh Positions") */}
          {stocksWithErrors.length > 0 && (
            <div className="space-y-2">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Info className="h-4 w-4 text-cyan-400" />
                Non-Numeric Values Handled Safely ({stocksWithErrors.length})
              </div>
              <p className="text-slate-400 text-[11px]">
                Preserved as raw text without converting to zero or generating false percentages:
              </p>
              <div className="divide-y divide-navy-800 border border-navy-800 rounded-xl bg-navy-850/60 overflow-hidden">
                {stocksWithErrors.map((s) => (
                  <div key={s.id} className="p-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-slate-200">{s.scripName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{s.symbol}</div>
                    </div>
                    <div className="text-amber-400 font-mono text-[11px] bg-amber-950/60 px-2 py-1 rounded border border-amber-800/60">
                      {s.errorReason || s.limitRawText || s.mwplRawText}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Unmatched / Newly Listed stocks */}
          {unmatchedStocks.length > 0 && (
            <div className="space-y-2">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <FileSpreadsheet className="h-4 w-4 text-amber-400" />
                New / Unmatched Stocks in Current Day ({unmatchedStocks.length})
              </div>
              <p className="text-slate-400 text-[11px]">
                Stocks present in Current Day file that were not found in Previous Day file:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {unmatchedStocks.map((s) => (
                  <div key={s.id} className="p-2 bg-navy-850 rounded-lg border border-navy-800">
                    <div className="font-semibold text-slate-200 truncate">{s.scripName}</div>
                    <div className="text-[10px] text-cyan-400 font-mono">{s.symbol} • Current J: {s.currentJ !== null ? `${s.currentJ.toFixed(2)}%` : '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {warnings.length === 0 && mismatches.length === 0 && stocksWithErrors.length === 0 && (
            <div className="text-center py-8 text-emerald-400 space-y-2">
              <CheckCircle className="h-10 w-10 mx-auto" />
              <div className="font-semibold text-sm">Perfect Data Alignment</div>
              <p className="text-slate-400 text-xs">All stocks matched cleanly by Column C with matching symbols and numeric values.</p>
            </div>
          )}

        </div>

        <div className="p-3 border-t border-navy-800 bg-navy-850 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-navy-750 hover:bg-navy-700 text-white text-xs font-medium"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};
