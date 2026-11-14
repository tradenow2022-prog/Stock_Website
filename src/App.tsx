import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { SummaryCards } from './components/SummaryCards';
import { BanWatchSection } from './components/BanWatchSection';
import { TopMoversSection } from './components/TopMoversSection';
import { ChartsSection } from './components/ChartsSection';
import { StockTable } from './components/StockTable';
import { StockDetailModal } from './components/StockDetailModal';
import { AuditDrawer } from './components/AuditDrawer';
import { CalculationExplainerModal } from './components/CalculationExplainerModal';
import { parseNSEExcelFile } from './utils/excelParser';
import { calculateComparison } from './utils/calculator';
import { exportComparisonToExcel } from './utils/excelExport';
import { 
  SAMPLE_PREVIOUS_ROWS, 
  SAMPLE_CURRENT_ROWS, 
  SAMPLE_PREVIOUS_DATE, 
  SAMPLE_CURRENT_DATE 
} from './utils/sampleData';
import { 
  FileParseResult, 
  ProcessedStockRow, 
  ComparisonSummary 
} from './types';
import { Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [previousFile, setPreviousFile] = useState<FileParseResult | null>(null);
  const [currentFile, setCurrentFile] = useState<FileParseResult | null>(null);
  const [processedStocks, setProcessedStocks] = useState<ProcessedStockRow[]>([]);
  const [summary, setSummary] = useState<ComparisonSummary | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [mismatches, setMismatches] = useState<string[]>([]);
  const [selectedStock, setSelectedStock] = useState<ProcessedStockRow | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [isAuditOpen, setIsAuditOpen] = useState<boolean>(false);
  const [isExplainerOpen, setIsExplainerOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Run calculation whenever both previous and current files are loaded
  const runComparison = useCallback(
    (prev: FileParseResult, curr: FileParseResult) => {
      try {
        const { processed, summary: sum, warnings: warns, mismatches: mism } = calculateComparison(
          curr.stocks,
          prev.stocks,
          curr.date,
          prev.date
        );

        setProcessedStocks(processed);
        setSummary(sum);
        setWarnings([...curr.warnings, ...prev.warnings, ...warns]);
        setMismatches(mism);
        setErrorMessage(null);
      } catch (err: any) {
        console.error('Calculation error:', err);
        setErrorMessage(err.message || 'An error occurred while calculating MWPL comparison');
      }
    },
    []
  );

  // File upload handlers
  const handlePreviousFileSelected = async (file: File) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const parsed = await parseNSEExcelFile(file);
      setPreviousFile(parsed);
      if (currentFile) {
        runComparison(parsed, currentFile);
      }
    } catch (err: any) {
      setErrorMessage(`Failed to parse Previous Day file: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCurrentFileSelected = async (file: File) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const parsed = await parseNSEExcelFile(file);
      setCurrentFile(parsed);
      if (previousFile) {
        runComparison(previousFile, parsed);
      }
    } catch (err: any) {
      setErrorMessage(`Failed to parse Current Day file: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearPrevious = () => {
    setPreviousFile(null);
    setProcessedStocks([]);
    setSummary(null);
  };

  const handleClearCurrent = () => {
    setCurrentFile(null);
    setProcessedStocks([]);
    setSummary(null);
  };

  // Instant demo sample data loader
  const handleLoadSample = () => {
    setIsLoading(true);
    setTimeout(() => {
      const prevSample: FileParseResult = {
        fileName: 'combineoi_12112026.xlsx',
        date: SAMPLE_PREVIOUS_DATE,
        rowCount: SAMPLE_PREVIOUS_ROWS.length,
        stocks: SAMPLE_PREVIOUS_ROWS,
        errors: [],
        warnings: [],
      };

      const currSample: FileParseResult = {
        fileName: 'combineoi_13112026.xlsx',
        date: SAMPLE_CURRENT_DATE,
        rowCount: SAMPLE_CURRENT_ROWS.length,
        stocks: SAMPLE_CURRENT_ROWS,
        errors: [],
        warnings: [],
      };

      setPreviousFile(prevSample);
      setCurrentFile(currSample);
      runComparison(prevSample, currSample);
      setIsLoading(false);
    }, 150);
  };

  // Auto load sample on first render so the user lands on an active, lively dashboard!
  useEffect(() => {
    handleLoadSample();
  }, []);

  // Export to Excel
  const handleExportExcel = () => {
    if (processedStocks.length === 0 || !summary) return;
    exportComparisonToExcel(processedStocks, summary);
  };

  const stocksWithErrors = processedStocks.filter((s) => s.hasErrors);
  const unmatchedStocks = processedStocks.filter((s) => !s.isMatched);

  return (
    <div className="min-h-screen bg-navy-950 flex flex-col selection:bg-cyan-500/20 selection:text-cyan-300">
      
      {/* Top Header */}
      <Header
        onLoadSampleData={handleLoadSample}
        onExportExcel={handleExportExcel}
        onOpenExplainer={() => setIsExplainerOpen(true)}
        onOpenAudit={() => setIsAuditOpen(true)}
        hasData={processedStocks.length > 0}
        currentDate={summary?.currentDate}
        previousDate={summary?.previousDate}
        warningCount={warnings.length + mismatches.length + stocksWithErrors.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        
        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs hover:text-white underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* File Upload Section */}
        <FileUpload
          previousFile={previousFile}
          currentFile={currentFile}
          onPreviousFileSelected={handlePreviousFileSelected}
          onCurrentFileSelected={handleCurrentFileSelected}
          onClearPrevious={handleClearPrevious}
          onClearCurrent={handleClearCurrent}
          isLoading={isLoading}
          onLoadSample={handleLoadSample}
        />

        {/* When data is loaded and calculated */}
        {summary && processedStocks.length > 0 && (
          <>
            {/* 1. Summary Metric Cards */}
            <SummaryCards
              summary={summary}
              selectedFilter={activeFilter}
              onSelectFilter={setActiveFilter}
            />

            {/* 2. Regulatory Ban Watch & High Utilisation Radar */}
            <BanWatchSection
              stocks={processedStocks}
              onSelectStock={setSelectedStock}
              onFilterBan={setActiveFilter}
            />

            {/* 3. Top MWPL Movers (Top 10 / 20 / 25 / 50 / All) */}
            <TopMoversSection
              topIncreased={summary.topIncreased}
              topDecreased={summary.topDecreased}
              onSelectStock={setSelectedStock}
            />

            {/* 4. Interactive Charts */}
            <ChartsSection
              summary={summary}
              onSelectStock={setSelectedStock}
            />

            {/* 4. Main Stock Comparison Table */}
            <StockTable
              stocks={processedStocks}
              onSelectStock={setSelectedStock}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
            />
          </>
        )}

        {/* Empty state when one or no files uploaded */}
        {!summary && (
          <div className="py-16 text-center border-2 border-dashed border-navy-800 rounded-2xl bg-navy-900/40 p-8 space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-navy-800 flex items-center justify-center text-cyan-400 border border-navy-750 shadow-inner">
              <RefreshCw className="h-6 w-6 text-slate-400" />
            </div>
            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-base font-bold text-white">Upload Both Daily NSE Excel Files</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload your Previous Day file (e.g. 12-Nov) and Current Day file (e.g. 13-Nov) above to automatically calculate MWPL percentages, match stocks by Column C, and compute difference L = J - K (Current - Previous).
              </p>
            </div>
            <button
              onClick={handleLoadSample}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-950/50 transition-all"
            >
              <Sparkles className="h-4 w-4" />
              <span>Load 12 &amp; 13 Nov Realistic Sample Data</span>
            </button>
          </div>
        )}

      </main>

      {/* Stock Detail Modal */}
      <StockDetailModal
        stock={selectedStock}
        onClose={() => setSelectedStock(null)}
      />

      {/* Audit Drawer */}
      <AuditDrawer
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        warnings={warnings}
        mismatches={mismatches}
        stocksWithErrors={stocksWithErrors}
        unmatchedStocks={unmatchedStocks}
      />

      {/* Calculation Explainer Reference Modal */}
      <CalculationExplainerModal
        isOpen={isExplainerOpen}
        onClose={() => setIsExplainerOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-navy-800/80 bg-navy-900/50 py-5 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>NSE F&amp;O MWPL Analytics • Complete Local Client-Side Calculation Engine</span>
          <span className="text-[11px] text-slate-400">
            Formulas: J = (H/E)*100 | K = Prev J | L = J - K (Current - Previous)
          </span>
        </div>
      </footer>

    </div>
  );
};
