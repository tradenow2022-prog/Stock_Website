import React, { useState } from 'react';
import { 
  TrendingUp, 
  Download, 
  FileSpreadsheet, 
  HelpCircle, 
  ShieldAlert, 
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { downloadSampleFile } from '../utils/sampleData';

interface HeaderProps {
  onLoadSampleData: () => void;
  onExportExcel: () => void;
  onOpenExplainer: () => void;
  onOpenAudit: () => void;
  hasData: boolean;
  currentDate?: string;
  previousDate?: string;
  warningCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onLoadSampleData,
  onExportExcel,
  onOpenExplainer,
  onOpenAudit,
  hasData,
  currentDate,
  previousDate,
  warningCount,
}) => {
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);

  return (
    <header className="border-b border-navy-800 bg-navy-900/90 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 py-3.5 transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand / Title */}
        <div className="flex items-center gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-900/30 border border-cyan-400/30">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                NSE <span className="text-cyan-400">F&O</span> MWPL Analytics
              </h1>
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 tracking-wider">
                Daily Comparison
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Market Wide Position Limit & Ban Radar • Pure Client-Side Engine
            </p>
          </div>
        </div>

        {/* Date Active Badges */}
        {hasData && (currentDate || previousDate) && (
          <div className="hidden lg:flex items-center gap-2 bg-navy-850/80 px-3 py-1.5 rounded-lg border border-navy-750 text-xs font-mono">
            <span className="text-slate-400">Previous:</span>
            <span className="text-amber-400 font-medium">{previousDate || 'N/A'}</span>
            <span className="text-slate-600">➔</span>
            <span className="text-slate-400">Current:</span>
            <span className="text-cyan-400 font-medium">{currentDate || 'N/A'}</span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          
          {/* Quick Demo Sample Data Button */}
          <button
            onClick={onLoadSampleData}
            title="Load realistic NSE 12 & 13 Nov 2026 data instantly"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-navy-750 text-slate-200 text-xs font-medium border border-navy-700 hover:border-cyan-500/50 transition-colors shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
            <span>Load Sample Data</span>
          </button>

          {/* Download Sample Files Dropdown */}
          <div className="relative">
            <button
              onClick={() => setSampleMenuOpen(!sampleMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800/80 hover:bg-navy-750 text-slate-300 text-xs font-medium border border-navy-700 hover:border-slate-600 transition-colors"
            >
              <Download className="h-3.5 w-3.5 text-slate-400" />
              <span>Sample Files</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {sampleMenuOpen && (
              <div 
                className="absolute right-0 mt-1.5 w-60 rounded-xl bg-navy-900 border border-navy-750 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95"
                onMouseLeave={() => setSampleMenuOpen(false)}
              >
                <div className="text-[11px] font-semibold text-slate-400 px-2.5 py-1 uppercase tracking-wider">
                  Test Excel Files (.xlsx)
                </div>
                <button
                  onClick={() => {
                    downloadSampleFile('previous');
                    setSampleMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs rounded-lg text-slate-200 hover:bg-navy-800 hover:text-cyan-300 flex items-center justify-between"
                >
                  <span>1. combineoi_12112026.xlsx</span>
                  <Download className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <button
                  onClick={() => {
                    downloadSampleFile('current');
                    setSampleMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 text-xs rounded-lg text-slate-200 hover:bg-navy-800 hover:text-cyan-300 flex items-center justify-between"
                >
                  <span>2. combineoi_13112026.xlsx</span>
                  <Download className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            )}
          </div>

          {/* Formula Explainer Modal Button */}
          <button
            onClick={onOpenExplainer}
            title="View exact calculation formulas (J, K, L)"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-navy-800/60 hover:bg-navy-750 text-slate-300 text-xs border border-navy-700/60 transition-colors"
          >
            <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">Formulas</span>
          </button>

          {/* Audit / Warnings Button */}
          {warningCount > 0 && (
            <button
              onClick={onOpenAudit}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-950/40 text-amber-300 border border-amber-800/60 text-xs font-medium hover:bg-amber-900/40 transition-colors"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              <span>{warningCount} Notice{warningCount > 1 ? 's' : ''}</span>
            </button>
          )}

          {/* Export to Excel Button */}
          <button
            onClick={onExportExcel}
            disabled={!hasData}
            title={hasData ? "Export 2-Sheet Excel Workbook" : "Upload files first to export"}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-all ${
              hasData
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/40 border border-emerald-400/30'
                : 'bg-navy-850 text-slate-500 border border-navy-800 cursor-not-allowed opacity-50'
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Export Excel</span>
          </button>
        </div>

      </div>
    </header>
  );
};
