import React, { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  BarChart3,
} from 'lucide-react';
import { ComparisonSummary, ProcessedStockRow } from '../types';

interface ChartsSectionProps {
  summary: ComparisonSummary;
  onSelectStock: (stock: ProcessedStockRow) => void;
}

const PIE_COLORS = {
  Increased: '#10B981', // Emerald
  Decreased: '#EF4444', // Rose
  Unchanged: '#64748B', // Slate
  Missing: '#F59E0B',   // Amber
};

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  summary,
  onSelectStock,
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'INCREASED' | 'DECREASED' | 'HIGHEST'>('OVERVIEW');
  const [chartLimit, setChartLimit] = useState<number>(25);

  // Donut data for status breakdown
  const pieData = [
    { name: 'Increased', value: summary.increasedCount, color: PIE_COLORS.Increased },
    { name: 'Decreased', value: summary.decreasedCount, color: PIE_COLORS.Decreased },
    { name: 'Unchanged', value: summary.unchangedCount, color: PIE_COLORS.Unchanged },
    ...(summary.missingCount > 0 ? [{ name: 'Missing', value: summary.missingCount, color: PIE_COLORS.Missing }] : []),
  ].filter((item) => item.value > 0);

  // Top Increased data (L > 0)
  const topIncreasedData = summary.topIncreased.slice(0, chartLimit).map((s) => ({
    symbol: s.symbol,
    scripName: s.scripName,
    // The increase in percentage points is L = Current J - Prev K
    increasePts: Number((s.differenceL || 0).toFixed(2)),
    currentJ: Number((s.currentJ || 0).toFixed(2)),
    previousJ: Number((s.previousJ || 0).toFixed(2)),
    diffL: Number((s.differenceL || 0).toFixed(2)),
    raw: s,
  }));

  // Top Decreased data (L < 0)
  const topDecreasedData = summary.topDecreased.slice(0, chartLimit).map((s) => ({
    symbol: s.symbol,
    scripName: s.scripName,
    // The decrease in percentage points is |L|
    decreasePts: Number(Math.abs(s.differenceL || 0).toFixed(2)),
    currentJ: Number((s.currentJ || 0).toFixed(2)),
    previousJ: Number((s.previousJ || 0).toFixed(2)),
    diffL: Number((s.differenceL || 0).toFixed(2)),
    raw: s,
  }));

  // Highest MWPL % data
  const highestMWPLData = summary.highestMWPL.slice(0, chartLimit).map((s) => ({
    symbol: s.symbol,
    scripName: s.scripName,
    currentJ: Number((s.currentJ || 0).toFixed(2)),
    previousJ: s.previousJ !== null ? Number(s.previousJ.toFixed(2)) : 0,
    banThreshold: 95.0,
    raw: s,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-navy-900 border border-navy-750 p-2.5 rounded-xl shadow-2xl text-xs space-y-1">
          <div className="font-bold text-white flex items-center justify-between gap-4">
            <span>{data.symbol || label}</span>
            <span className="text-[10px] text-slate-400 truncate max-w-[120px]">{data.scripName}</span>
          </div>
          {data.currentJ !== undefined && (
            <div className="text-cyan-400 font-mono">
              Current MWPL (J): <span className="font-bold">{data.currentJ}%</span>
            </div>
          )}
          {data.previousJ !== undefined && (
            <div className="text-amber-400 font-mono">
              Previous MWPL (K): <span className="font-bold">{data.previousJ}%</span>
            </div>
          )}
          {data.diffL !== undefined && (
            <div className="text-slate-300 font-mono">
              Diff L (J - K): <span className={data.diffL > 0 ? 'text-emerald-400' : data.diffL < 0 ? 'text-rose-400' : 'text-slate-300'}>
                {data.diffL > 0 ? `+${data.diffL}` : data.diffL}%
              </span>
            </div>
          )}
          {data.value !== undefined && (
            <div className="text-slate-300 font-mono">
              Count: <span className="font-bold text-white">{data.value}</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-navy-900/80 border border-navy-800 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-navy-800 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Visual Position Analytics</h3>
            <p className="text-xs text-slate-400">
              Interactive distribution, top movers &amp; MWPL proximity
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center flex-wrap gap-1 bg-navy-850 p-1 rounded-xl border border-navy-750">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'OVERVIEW'
                ? 'bg-cyan-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('INCREASED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
              activeTab === 'INCREASED'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-emerald-400'
            }`}
          >
            <TrendingUp className="h-3 w-3" />
            <span>Top Increased</span>
          </button>
          <button
            onClick={() => setActiveTab('DECREASED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
              activeTab === 'DECREASED'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            <TrendingDown className="h-3 w-3" />
            <span>Top Decreased</span>
          </button>
          <button
            onClick={() => setActiveTab('HIGHEST')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
              activeTab === 'HIGHEST'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-purple-400'
            }`}
          >
            <AlertCircle className="h-3 w-3" />
            <span>Highest MWPL %</span>
          </button>
        </div>

        {/* Top N Limit for Charts */}
        {activeTab !== 'OVERVIEW' && (
          <div className="flex items-center gap-1 bg-navy-850 p-1 rounded-xl border border-navy-750">
            <span className="text-[10px] text-slate-400 font-medium px-1.5">Chart:</span>
            {[10, 20, 25, 50].map((num) => (
              <button
                key={num}
                onClick={() => setChartLimit(num)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-all ${
                  chartLimit === num
                    ? 'bg-cyan-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Top {num}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab 1: Overview (Donut Breakdown + Top Movers side-by-side) */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Donut Chart */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="h-56 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#0A1120" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold font-mono text-white">
                  {summary.totalCurrentStocks}
                </span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                  Stocks
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs mt-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-slate-300">Increased ({summary.increasedCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-slate-300">Decreased ({summary.decreasedCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                <span className="text-slate-300">Unchanged ({summary.unchangedCount})</span>
              </div>
              {summary.missingCount > 0 && (
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-300">Unmatched ({summary.missingCount})</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Summary Highlights */}
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">
              Market Position Analysis
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-navy-850 rounded-xl border border-navy-750">
                <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Largest MWPL Jump (L &gt; 0)
                </div>
                {summary.topIncreased.length > 0 ? (
                  <div
                    onClick={() => onSelectStock(summary.topIncreased[0])}
                    className="mt-2 cursor-pointer group"
                  >
                    <div className="font-bold text-sm text-white group-hover:text-emerald-300">
                      {summary.topIncreased[0].symbol}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {summary.topIncreased[0].scripName}
                    </div>
                    <div className="mt-1 text-xs font-mono text-emerald-400 font-semibold">
                      +{Math.abs(summary.topIncreased[0].differenceL || 0).toFixed(2)}% pts increase
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 mt-2">None</div>
                )}
              </div>

              <div className="p-3 bg-navy-850 rounded-xl border border-navy-750">
                <div className="text-[11px] text-rose-400 font-semibold flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" />
                  Largest MWPL Drop (L &lt; 0)
                </div>
                {summary.topDecreased.length > 0 ? (
                  <div
                    onClick={() => onSelectStock(summary.topDecreased[0])}
                    className="mt-2 cursor-pointer group"
                  >
                    <div className="font-bold text-sm text-white group-hover:text-rose-300">
                      {summary.topDecreased[0].symbol}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {summary.topDecreased[0].scripName}
                    </div>
                    <div className="mt-1 text-xs font-mono text-rose-400 font-semibold">
                      -{Math.abs(summary.topDecreased[0].differenceL || 0).toFixed(2)}% pts decrease
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 mt-2">None</div>
                )}
              </div>
            </div>

            <div className="p-3 bg-navy-850/60 rounded-xl border border-navy-750/80 text-xs text-slate-300 space-y-1">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Formula Interpretation Reminder</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                <strong className="text-emerald-400 font-mono">L = J - K &gt; 0</strong> signifies Current MWPL utilisation is greater than Previous day (Increased).
                <br />
                <strong className="text-rose-400 font-mono">L = J - K &lt; 0</strong> signifies Current MWPL utilisation is lower than Previous day (Decreased).
              </p>
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: Top Stocks with Largest MWPL Utilisation Increase */}
      {activeTab === 'INCREASED' && (
        <div>
          <div className="mb-2 text-xs text-slate-400">
            Stocks where MWPL utilisation percentage increased the most between previous day (K) and current day (J):
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topIncreasedData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4E" />
                <XAxis dataKey="symbol" stroke="#64748B" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 11 }} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="increasePts" 
                  name="Increase in MWPL % Points" 
                  fill="#10B981" 
                  radius={[4, 4, 0, 0]}
                  onClick={(data) => {
                    if (data && data.raw) onSelectStock(data.raw);
                  }}
                  cursor="pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab 3: Top Stocks with Largest MWPL Utilisation Decrease */}
      {activeTab === 'DECREASED' && (
        <div>
          <div className="mb-2 text-xs text-slate-400">
            Stocks where MWPL utilisation percentage decreased the most (cooling off):
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topDecreasedData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4E" />
                <XAxis dataKey="symbol" stroke="#64748B" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 11 }} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="decreasePts" 
                  name="Decrease in MWPL % Points" 
                  fill="#EF4444" 
                  radius={[4, 4, 0, 0]}
                  onClick={(data) => {
                    if (data && data.raw) onSelectStock(data.raw);
                  }}
                  cursor="pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab 4: Highest MWPL % (Approaching 95% threshold) */}
      {activeTab === 'HIGHEST' && (
        <div>
          <div className="mb-2 text-xs text-slate-400 flex items-center justify-between">
            <span>Stocks with highest current MWPL utilisation (threshold line at 95% = F&amp;O Ban):</span>
            <span className="text-rose-400 font-mono font-semibold">Ban Threshold: 95.00%</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={highestMWPLData} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E2D4E" />
                <XAxis dataKey="symbol" stroke="#64748B" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748B" tick={{ fontSize: 11 }} domain={[50, 100]} unit="%" />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="currentJ" 
                  name="Current MWPL % (J)" 
                  fill="#8B5CF6" 
                  radius={[4, 4, 0, 0]}
                  onClick={(data) => {
                    if (data && data.raw) onSelectStock(data.raw);
                  }}
                  cursor="pointer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
