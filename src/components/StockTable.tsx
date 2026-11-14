import React, { useState, useMemo } from 'react';
import { 
  Search, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertCircle
} from 'lucide-react';
import { ProcessedStockRow } from '../types';

interface StockTableProps {
  stocks: ProcessedStockRow[];
  onSelectStock: (stock: ProcessedStockRow) => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export type SortField = 'scripName' | 'symbol' | 'mwpl' | 'openInterest' | 'limitForNextDay' | 'currentJ' | 'previousJ' | 'differenceL';
export type SortDirection = 'asc' | 'desc';

export const StockTable: React.FC<StockTableProps> = ({
  stocks,
  onSelectStock,
  activeFilter,
  onFilterChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('scripName');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Format integer numbers with commas
  const formatNumber = (num: number | null | undefined): string => {
    if (num === null || num === undefined) return '—';
    return num.toLocaleString('en-IN');
  };

  // Handle column header sort toggle
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      // For percentages and differences, default to descending
      if (['currentJ', 'previousJ', 'limitForNextDay', 'mwpl'].includes(field)) {
        setSortDirection('desc');
      } else {
        setSortDirection('asc');
      }
    }
  };

  // Filtered & Sorted Data
  const filteredStocks = useMemo(() => {
    return stocks.filter((stock) => {
      // Search matching (by Scrip Name or Symbol)
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        q === '' ||
        stock.scripName.toLowerCase().includes(q) ||
        stock.symbol.toLowerCase().includes(q) ||
        stock.isin.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      // Category filter matching
      if (activeFilter === 'ALL') return true;
      if (activeFilter === 'MATCHED') return stock.isMatched;
      if (activeFilter === 'INCREASED') return stock.status === 'INCREASED';
      if (activeFilter === 'DECREASED') return stock.status === 'DECREASED';
      if (activeFilter === 'UNCHANGED') return stock.status === 'UNCHANGED';
      if (activeFilter === 'UNMATCHED') return !stock.isMatched;
      if (activeFilter === 'IN_BAN') return stock.banCategory === 'IN_BAN';
      if (activeFilter === 'BAN_ALERT') return stock.banCategory === 'BAN_ALERT';

      return true;
    });
  }, [stocks, searchQuery, activeFilter]);

  const sortedStocks = useMemo(() => {
    return [...filteredStocks].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      // Handle nulls
      if (valA === null || valA === undefined) return 1;
      if (valB === null || valB === undefined) return -1;

      if (typeof valA === 'string') {
        const cmp = valA.localeCompare(valB, undefined, { sensitivity: 'base' });
        return sortDirection === 'asc' ? cmp : -cmp;
      }

      if (typeof valA === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }

      return 0;
    });
  }, [filteredStocks, sortField, sortDirection]);

  // Pagination
  const totalPages = pageSize === -1 ? 1 : Math.ceil(sortedStocks.length / pageSize);
  const paginatedStocks = useMemo(() => {
    if (pageSize === -1) return sortedStocks;
    const start = (currentPage - 1) * pageSize;
    return sortedStocks.slice(start, start + pageSize);
  }, [sortedStocks, currentPage, pageSize]);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-500 opacity-60 group-hover:opacity-100" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-cyan-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-cyan-400" />
    );
  };

  return (
    <div className="bg-navy-900/90 border border-navy-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-sm">
      
      {/* Controls Bar: Search & Filter Tabs */}
      <div className="p-4 border-b border-navy-800 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Stock Name (Col C) or Symbol (Col D)..."
            className="w-full pl-9 pr-4 py-2 bg-navy-850 border border-navy-750 focus:border-cyan-500 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center flex-wrap gap-1.5 overflow-x-auto text-xs">
          {[
            { id: 'ALL', label: 'All Stocks', count: stocks.length },
            { id: 'INCREASED', label: 'Increased (L > 0)', count: stocks.filter(s => s.status === 'INCREASED').length, color: 'text-emerald-400' },
            { id: 'DECREASED', label: 'Decreased (L < 0)', count: stocks.filter(s => s.status === 'DECREASED').length, color: 'text-rose-400' },
            { id: 'UNCHANGED', label: 'Unchanged (L = 0)', count: stocks.filter(s => s.status === 'UNCHANGED').length },
            { id: 'IN_BAN', label: 'In Ban (≥ 95%)', count: stocks.filter(s => s.banCategory === 'IN_BAN').length, color: 'text-rose-400' },
            { id: 'BAN_ALERT', label: 'Alert (85-95%)', count: stocks.filter(s => s.banCategory === 'BAN_ALERT').length, color: 'text-amber-400' },
            { id: 'UNMATCHED', label: 'Missing / New', count: stocks.filter(s => !s.isMatched).length, color: 'text-amber-400' },
          ].map((pill) => (
            <button
              key={pill.id}
              onClick={() => {
                onFilterChange(pill.id);
                setCurrentPage(1);
              }}
              className={`px-2.5 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1.5 ${
                activeFilter === pill.id
                  ? 'bg-navy-750 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'bg-navy-850/60 text-slate-400 hover:text-slate-200 border border-navy-800'
              }`}
            >
              <span className={pill.color || ''}>{pill.label}</span>
              <span className="text-[10px] px-1 py-0.2 rounded bg-navy-800 font-mono text-slate-400">
                {pill.count}
              </span>
            </button>
          ))}
        </div>

      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-navy-950/90 border-b border-navy-800 text-[11px] uppercase tracking-wider text-slate-400 select-none">
              
              {/* Stock Name (Col C) */}
              <th
                onClick={() => handleSort('scripName')}
                className="py-3 px-3.5 font-semibold cursor-pointer group hover:text-white"
              >
                <div className="flex items-center gap-1.5">
                  <span>Stock Name (Col C)</span>
                  {renderSortIcon('scripName')}
                </div>
              </th>

              {/* Symbol (Col D) */}
              <th
                onClick={() => handleSort('symbol')}
                className="py-3 px-3 font-semibold cursor-pointer group hover:text-white"
              >
                <div className="flex items-center gap-1.5">
                  <span>Symbol (D)</span>
                  {renderSortIcon('symbol')}
                </div>
              </th>

              {/* MWPL (Col E) */}
              <th
                onClick={() => handleSort('mwpl')}
                className="py-3 px-3 font-semibold text-right cursor-pointer group hover:text-white"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>MWPL (E)</span>
                  {renderSortIcon('mwpl')}
                </div>
              </th>

              {/* Open Interest (Col F) */}
              <th
                onClick={() => handleSort('openInterest')}
                className="py-3 px-3 font-semibold text-right cursor-pointer group hover:text-white"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Open Int (F)</span>
                  {renderSortIcon('openInterest')}
                </div>
              </th>

              {/* Limit Next Day (Col H) */}
              <th
                onClick={() => handleSort('limitForNextDay')}
                className="py-3 px-3 font-semibold text-right cursor-pointer group hover:text-white"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Limit Next Day (H)</span>
                  {renderSortIcon('limitForNextDay')}
                </div>
              </th>

              {/* Current MWPL % (Col J) */}
              <th
                onClick={() => handleSort('currentJ')}
                className="py-3 px-3 font-semibold text-right cursor-pointer group hover:text-cyan-400 bg-cyan-950/20"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-cyan-300">Current MWPL % (J)</span>
                  {renderSortIcon('currentJ')}
                </div>
              </th>

              {/* Previous MWPL % (Col K) */}
              <th
                onClick={() => handleSort('previousJ')}
                className="py-3 px-3 font-semibold text-right cursor-pointer group hover:text-amber-400 bg-amber-950/10"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-amber-300">Previous MWPL % (K)</span>
                  {renderSortIcon('previousJ')}
                </div>
              </th>

              {/* Difference L = J - K */}
              <th
                onClick={() => handleSort('differenceL')}
                className="py-3 px-3.5 font-semibold text-right cursor-pointer group hover:text-white"
              >
                <div className="flex items-center justify-end gap-1.5">
                  <span>Diff L (J - K)</span>
                  {renderSortIcon('differenceL')}
                </div>
              </th>

              {/* Status */}
              <th className="py-3 px-3 font-semibold text-center">
                <span>Utilisation Status</span>
              </th>

              {/* Action */}
              <th className="py-3 px-3 text-center"></th>
            </tr>
          </thead>

          <tbody className="divide-y divide-navy-800/60 font-mono">
            {paginatedStocks.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-slate-400 font-sans">
                  <AlertCircle className="h-8 w-8 mx-auto text-slate-500 mb-2" />
                  <p className="font-medium text-slate-300">No stocks match your filter or search query</p>
                  <p className="text-xs text-slate-500 mt-1">Try clearing the search or choosing another filter</p>
                </td>
              </tr>
            ) : (
              paginatedStocks.map((stock) => {
                const isBan = stock.banCategory === 'IN_BAN';
                const isAlert = stock.banCategory === 'BAN_ALERT';
                const isIncreased = stock.status === 'INCREASED';
                const isDecreased = stock.status === 'DECREASED';
                const isUnchanged = stock.status === 'UNCHANGED';

                return (
                  <tr
                    key={stock.id}
                    onClick={() => onSelectStock(stock)}
                    className="hover:bg-navy-800/60 cursor-pointer transition-colors group"
                  >
                    {/* Stock Name */}
                    <td className="py-2.5 px-3.5 font-sans font-medium text-slate-200 group-hover:text-cyan-300">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[200px]" title={stock.scripName}>
                          {stock.scripName}
                        </span>
                        {isBan && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40">
                            BAN
                          </span>
                        )}
                        {isAlert && (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40">
                            WATCH
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Symbol */}
                    <td className="py-2.5 px-3 text-cyan-400 font-bold">
                      {stock.symbol}
                    </td>

                    {/* MWPL (Col E) */}
                    <td className="py-2.5 px-3 text-right text-slate-300">
                      {stock.mwpl !== null ? formatNumber(stock.mwpl) : (
                        <span className="text-amber-400 font-sans text-[11px]">{stock.mwplRawText || 'N/A'}</span>
                      )}
                    </td>

                    {/* Open Interest (Col F) */}
                    <td className="py-2.5 px-3 text-right text-slate-400">
                      {formatNumber(stock.openInterest)}
                    </td>

                    {/* Limit Next Day (Col H) */}
                    <td className="py-2.5 px-3 text-right text-slate-300">
                      {stock.limitForNextDay !== null ? formatNumber(stock.limitForNextDay) : (
                        <span className="text-amber-400 font-sans text-[11px]">{stock.limitRawText || 'N/A'}</span>
                      )}
                    </td>

                    {/* Current MWPL % (Col J) */}
                    <td className="py-2.5 px-3 text-right bg-cyan-950/10 font-bold">
                      {stock.currentJ !== null ? (
                        <span
                          className={
                            isBan
                              ? 'text-rose-400 font-extrabold'
                              : isAlert
                              ? 'text-amber-400 font-bold'
                              : 'text-cyan-300'
                          }
                          title={`Full Precision: ${stock.currentJ}%`}
                        >
                          {stock.currentJ.toFixed(2)}%
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>

                    {/* Previous MWPL % (Col K) */}
                    <td className="py-2.5 px-3 text-right bg-amber-950/5 text-amber-300">
                      {stock.previousJ !== null ? (
                        <span title={`Full Precision: ${stock.previousJ}%`}>
                          {stock.previousJ.toFixed(2)}%
                        </span>
                      ) : (
                        <span className="text-slate-500 font-sans text-[11px]">Unmatched</span>
                      )}
                    </td>

                    {/* Difference L = K - J */}
                    <td className="py-2.5 px-3.5 text-right font-bold">
                      {stock.differenceL !== null ? (
                        <span
                          className={
                            isIncreased
                              ? 'text-emerald-400'
                              : isDecreased
                              ? 'text-rose-400'
                              : 'text-slate-400'
                          }
                          title={`Exact Difference: ${stock.differenceL}`}
                        >
                          {stock.differenceL > 0
                            ? `+${stock.differenceL.toFixed(2)}%`
                            : `${stock.differenceL.toFixed(2)}%`}
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>

                    {/* Utilisation Status */}
                    <td className="py-2.5 px-3 text-center font-sans">
                      {isIncreased && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 text-[10px] font-semibold">
                          <TrendingUp className="h-3 w-3 text-emerald-400" />
                          Increased
                        </span>
                      )}
                      {isDecreased && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-950/60 border border-rose-700/60 text-rose-300 text-[10px] font-semibold">
                          <TrendingDown className="h-3 w-3 text-rose-400" />
                          Decreased
                        </span>
                      )}
                      {isUnchanged && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px]">
                          <Minus className="h-3 w-3" />
                          Unchanged
                        </span>
                      )}
                      {!stock.isMatched && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-950/40 border border-amber-800/40 text-amber-300 text-[10px]">
                          New / Unmatched
                        </span>
                      )}
                    </td>

                    {/* Action Arrow */}
                    <td className="py-2.5 px-3 text-right">
                      <ExternalLink className="h-3.5 w-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3.5 border-t border-navy-800 bg-navy-950/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span>Show:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-navy-850 border border-navy-750 text-white rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-cyan-500"
          >
            <option value={15}>15 stocks</option>
            <option value={25}>25 stocks</option>
            <option value={50}>50 stocks</option>
            <option value={100}>100 stocks</option>
            <option value={-1}>All stocks ({sortedStocks.length})</option>
          </select>
          <span className="text-slate-500">
            Showing {sortedStocks.length === 0 ? 0 : (currentPage - 1) * (pageSize === -1 ? sortedStocks.length : pageSize) + 1} to{' '}
            {pageSize === -1 ? sortedStocks.length : Math.min(currentPage * pageSize, sortedStocks.length)} of {sortedStocks.length} filtered
          </span>
        </div>

        {pageSize !== -1 && totalPages > 1 && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 rounded-lg border border-navy-750 hover:bg-navy-800 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono text-slate-300">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 rounded-lg border border-navy-750 hover:bg-navy-800 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
