import React, { useRef, useState } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Calendar, 
  CheckCircle2, 
  X, 
  FileText,
  Layers,
  ArrowRight
} from 'lucide-react';
import { FileParseResult } from '../types';

interface FileUploadProps {
  previousFile: FileParseResult | null;
  currentFile: FileParseResult | null;
  onPreviousFileSelected: (file: File) => void;
  onCurrentFileSelected: (file: File) => void;
  onClearPrevious: () => void;
  onClearCurrent: () => void;
  isLoading: boolean;
  onLoadSample: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  previousFile,
  currentFile,
  onPreviousFileSelected,
  onCurrentFileSelected,
  onClearPrevious,
  onClearCurrent,
  isLoading,
  onLoadSample,
}) => {
  const prevInputRef = useRef<HTMLInputElement>(null);
  const currInputRef = useRef<HTMLInputElement>(null);

  const [prevDragOver, setPrevDragOver] = useState(false);
  const [currDragOver, setCurrDragOver] = useState(false);

  const handlePrevDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setPrevDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onPreviousFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleCurrDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setCurrDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onCurrentFileSelected(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="bg-navy-900/80 border border-navy-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 mb-4 border-b border-navy-800/80 gap-2">
        <div>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <UploadCloud className="h-5 w-5 text-cyan-400" />
            Upload Daily NSE F&O Excel Files
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Dates are extracted from <span className="text-cyan-300 font-mono">Column A</span>. 
            Stocks are dynamically matched by <span className="text-cyan-300 font-mono">Scrip Name (Col C)</span>.
          </p>
        </div>

        {(!previousFile && !currentFile) && (
          <button
            onClick={onLoadSample}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
          >
            <span>Don't have files right now? Try with sample files</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Box 1: Previous Trading Day File */}
        <div
          onDragOver={(e) => { e.preventDefault(); setPrevDragOver(true); }}
          onDragLeave={() => setPrevDragOver(false)}
          onDrop={handlePrevDrop}
          className={`relative border-2 border-dashed rounded-xl p-4 transition-all ${
            prevDragOver 
              ? 'border-amber-400 bg-amber-950/20 shadow-lg shadow-amber-950/30' 
              : previousFile 
              ? 'border-amber-500/40 bg-navy-850/90' 
              : 'border-navy-750 hover:border-navy-600 bg-navy-850/40'
          }`}
        >
          <input
            type="file"
            ref={prevInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onPreviousFileSelected(e.target.files[0]);
              }
            }}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />

          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[11px] font-bold flex items-center justify-center">
                1
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                Previous Trading Day File
              </span>
            </div>
            {previousFile && (
              <button
                onClick={(e) => { e.stopPropagation(); onClearPrevious(); }}
                className="p-1 hover:bg-navy-750 text-slate-400 hover:text-rose-400 rounded-md transition-colors"
                title="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {previousFile ? (
            <div className="mt-3.5 space-y-2">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-8 w-8 text-amber-400 flex-shrink-0" />
                <div className="overflow-hidden">
                  <div className="text-sm font-medium text-white truncate" title={previousFile.fileName}>
                    {previousFile.fileName}
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1 text-amber-300 font-mono">
                      <Calendar className="h-3 w-3" />
                      {previousFile.date}
                    </span>
                    <span>•</span>
                    <span className="text-slate-300">{previousFile.rowCount} stocks parsed</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-navy-750 text-xs">
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ready (Col J calculated / mapped)
                </span>
                <button
                  onClick={() => prevInputRef.current?.click()}
                  className="text-slate-400 hover:text-slate-200 underline"
                >
                  Change file
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => prevInputRef.current?.click()}
              className="mt-3 py-6 flex flex-col items-center justify-center text-center cursor-pointer group"
            >
              <div className="p-3 rounded-full bg-navy-800 text-slate-400 group-hover:text-amber-400 group-hover:bg-navy-750 transition-colors">
                <FileText className="h-6 w-6" />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-300 group-hover:text-white">
                Drop previous day Excel here or <span className="text-amber-400">browse</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                e.g. combineoi_12112026.xlsx (.xlsx, .xls, .csv)
              </p>
            </div>
          )}
        </div>

        {/* Box 2: Current Trading Day File */}
        <div
          onDragOver={(e) => { e.preventDefault(); setCurrDragOver(true); }}
          onDragLeave={() => setCurrDragOver(false)}
          onDrop={handleCurrDrop}
          className={`relative border-2 border-dashed rounded-xl p-4 transition-all ${
            currDragOver 
              ? 'border-cyan-400 bg-cyan-950/20 shadow-lg shadow-cyan-950/30' 
              : currentFile 
              ? 'border-cyan-500/40 bg-navy-850/90' 
              : 'border-navy-750 hover:border-navy-600 bg-navy-850/40'
          }`}
        >
          <input
            type="file"
            ref={currInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onCurrentFileSelected(e.target.files[0]);
              }
            }}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />

          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 text-[11px] font-bold flex items-center justify-center">
                2
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Current Trading Day File
              </span>
            </div>
            {currentFile && (
              <button
                onClick={(e) => { e.stopPropagation(); onClearCurrent(); }}
                className="p-1 hover:bg-navy-750 text-slate-400 hover:text-rose-400 rounded-md transition-colors"
                title="Remove file"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {currentFile ? (
            <div className="mt-3.5 space-y-2">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-8 w-8 text-cyan-400 flex-shrink-0" />
                <div className="overflow-hidden">
                  <div className="text-sm font-medium text-white truncate" title={currentFile.fileName}>
                    {currentFile.fileName}
                  </div>
                  <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                    <span className="flex items-center gap-1 text-cyan-300 font-mono">
                      <Calendar className="h-3 w-3" />
                      {currentFile.date}
                    </span>
                    <span>•</span>
                    <span className="text-slate-300">{currentFile.rowCount} stocks parsed</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-navy-750 text-xs">
                <span className="text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ready (Step 1 J = H / E * 100)
                </span>
                <button
                  onClick={() => currInputRef.current?.click()}
                  className="text-slate-400 hover:text-slate-200 underline"
                >
                  Change file
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => currInputRef.current?.click()}
              className="mt-3 py-6 flex flex-col items-center justify-center text-center cursor-pointer group"
            >
              <div className="p-3 rounded-full bg-navy-800 text-slate-400 group-hover:text-cyan-400 group-hover:bg-navy-750 transition-colors">
                <FileText className="h-6 w-6" />
              </div>
              <p className="mt-2 text-xs font-medium text-slate-300 group-hover:text-white">
                Drop current day Excel here or <span className="text-cyan-400">browse</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                e.g. combineoi_13112026.xlsx (.xlsx, .xls, .csv)
              </p>
            </div>
          )}
        </div>

      </div>

      {isLoading && (
        <div className="mt-4 flex items-center justify-center gap-2.5 py-3 bg-navy-850 rounded-xl text-cyan-400 text-xs font-medium animate-pulse">
          <Layers className="h-4 w-4 animate-spin" />
          <span>Parsing Excel workbooks & calculating exact MWPL differences...</span>
        </div>
      )}
    </div>
  );
};
