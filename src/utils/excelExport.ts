import * as XLSX from 'xlsx';
import { ProcessedStockRow, ComparisonSummary } from '../types';

/**
 * Exports the processed NSE F&O MWPL comparison to an Excel workbook
 * Creates two dedicated sheets:
 * Sheet 1: "Final Analysis" - Columns A-H + Column J + Column K + Column L + Status
 * Sheet 2: "Calculation Audit" - Side-by-side audit of Previous and Current days + Formula details
 */
export function exportComparisonToExcel(
  processedStocks: ProcessedStockRow[],
  summary: ComparisonSummary,
  fileNamePrefix = 'NSE_FO_MWPL_Comparison'
): void {
  const wb = XLSX.utils.book_new();

  // -------------------------------------------------------------
  // Sheet 1: Final Analysis
  // Columns A-H (Original current data) + J (Current MWPL %) + K (Previous MWPL %) + L (Difference)
  // -------------------------------------------------------------
  const sheet1Data: any[] = [];

  // Sheet 1 Headers
  const sheet1Headers = [
    'Date (Col A)',
    'ISIN (Col B)',
    'Scrip Name (Col C)',
    'NSE Symbol (Col D)',
    'MWPL (Col E)',
    'Open Interest (Col F)',
    'Future Equivalent OI (Col G)',
    'Limit for Next Day (Col H)',
    'Current MWPL % (Col J = H/E*100)',
    'Previous MWPL % (Col K = Matched Prev J)',
    'Overall Difference (Col L = J - K)',
    'Utilisation Status',
    'F&O Ban Status',
    'Notes / Errors',
  ];
  sheet1Data.push(sheet1Headers);

  // Rows sorted alphabetically by Scrip Name (Column C)
  for (const row of processedStocks) {
    sheet1Data.push([
      row.currentDate || '',
      row.isin || '',
      row.scripName || '',
      row.symbol || '',
      row.mwpl !== null ? row.mwpl : (row.mwplRawText || 'N/A'),
      row.openInterest !== null ? row.openInterest : 'N/A',
      row.futureEquivalentOI !== null ? row.futureEquivalentOI : 'N/A',
      row.limitForNextDay !== null ? row.limitForNextDay : (row.limitRawText || 'N/A'),
      row.currentJ !== null ? Number(row.currentJ.toFixed(6)) : 'N/A',
      row.previousJ !== null ? Number(row.previousJ.toFixed(6)) : (row.isMatched ? 'N/A' : 'Unmatched'),
      row.differenceL !== null ? Number(row.differenceL.toFixed(6)) : 'N/A',
      row.status === 'INCREASED'
        ? 'Increased (L > 0)'
        : row.status === 'DECREASED'
        ? 'Decreased (L < 0)'
        : row.status === 'UNCHANGED'
        ? 'Unchanged (L = 0)'
        : 'Unmatched',
      row.banCategory === 'IN_BAN'
        ? 'IN BAN (>= 95%)'
        : row.banCategory === 'BAN_ALERT'
        ? 'BAN ALERT (>= 85%)'
        : row.banCategory === 'EXITING_BAN'
        ? 'EXITING BAN (< 85%)'
        : 'NORMAL (< 80%)',
      row.hasErrors ? row.errorReason : '',
    ]);
  }

  const ws1 = XLSX.utils.aoa_to_sheet(sheet1Data);

  // Set column widths for Sheet 1
  ws1['!cols'] = [
    { wch: 14 }, // Date
    { wch: 15 }, // ISIN
    { wch: 32 }, // Scrip Name
    { wch: 14 }, // Symbol
    { wch: 16 }, // MWPL
    { wch: 16 }, // OI
    { wch: 18 }, // Future Equivalent OI
    { wch: 18 }, // Limit for Next Day
    { wch: 22 }, // Current J
    { wch: 24 }, // Previous K
    { wch: 22 }, // Difference L
    { wch: 18 }, // Status
    { wch: 18 }, // Ban status
    { wch: 25 }, // Notes
  ];

  XLSX.utils.book_append_sheet(wb, ws1, 'Final Analysis');

  // -------------------------------------------------------------
  // Sheet 2: Calculation Audit
  // Previous Day vs Current Day values side-by-side with match verification
  // -------------------------------------------------------------
  const sheet2Data: any[] = [];

  const sheet2Headers = [
    'Scrip Name (Col C)',
    'NSE Symbol (Col D)',
    'Match Status',
    'Previous Date',
    'Previous MWPL (E_prev)',
    'Previous Limit Next Day (H_prev)',
    'Previous Calc J %',
    'Current Date',
    'Current MWPL (E_curr)',
    'Current Limit Next Day (H_curr)',
    'Current Calc J %',
    'Matched Column K',
    'Difference Col L (J - K)',
    'Utilisation Interpretation',
    'Calculation Breakdown',
  ];
  sheet2Data.push(sheet2Headers);

  for (const row of processedStocks) {
    const prev = row.previousRecord;
    const matchStatus = row.isMatched ? 'Matched by Scrip Name' : 'New / Unmatched in Previous Day';
    const interp =
      row.status === 'INCREASED'
        ? 'Current utilisation increased (L > 0)'
        : row.status === 'DECREASED'
        ? 'Current utilisation decreased (L < 0)'
        : row.status === 'UNCHANGED'
        ? 'No change in utilisation (L = 0)'
        : 'Cannot compare (unmatched)';

    const calcBreakdown =
      row.currentJ !== null && row.previousJ !== null
        ? `J(${row.currentJ.toFixed(2)}%) - K(${row.previousJ.toFixed(2)}%) = L(${row.differenceL !== null ? (row.differenceL > 0 ? `+${row.differenceL.toFixed(4)}` : row.differenceL.toFixed(4)) : ''})`
        : 'Incomplete data';

    sheet2Data.push([
      row.scripName,
      row.symbol,
      matchStatus,
      prev?.date || (row.isMatched ? summary.previousDate : 'N/A'),
      prev?.mwpl !== null && prev?.mwpl !== undefined ? prev.mwpl : 'N/A',
      prev?.limitForNextDay !== null && prev?.limitForNextDay !== undefined ? prev.limitForNextDay : 'N/A',
      prev?.calculatedJ !== null && prev?.calculatedJ !== undefined ? Number(prev.calculatedJ.toFixed(6)) : 'N/A',
      row.currentDate || summary.currentDate,
      row.mwpl !== null ? row.mwpl : (row.mwplRawText || 'N/A'),
      row.limitForNextDay !== null ? row.limitForNextDay : (row.limitRawText || 'N/A'),
      row.currentJ !== null ? Number(row.currentJ.toFixed(6)) : 'N/A',
      row.previousJ !== null ? Number(row.previousJ.toFixed(6)) : 'N/A',
      row.differenceL !== null ? Number(row.differenceL.toFixed(6)) : 'N/A',
      interp,
      calcBreakdown,
    ]);
  }

  const ws2 = XLSX.utils.aoa_to_sheet(sheet2Data);
  ws2['!cols'] = [
    { wch: 32 }, // Scrip Name
    { wch: 14 }, // Symbol
    { wch: 22 }, // Match status
    { wch: 14 }, // Prev Date
    { wch: 18 }, // Prev MWPL
    { wch: 20 }, // Prev Limit
    { wch: 18 }, // Prev J%
    { wch: 14 }, // Curr Date
    { wch: 18 }, // Curr MWPL
    { wch: 20 }, // Curr Limit
    { wch: 18 }, // Curr J%
    { wch: 18 }, // Col K
    { wch: 18 }, // Col L
    { wch: 30 }, // Interpretation
    { wch: 40 }, // Breakdown
  ];

  XLSX.utils.book_append_sheet(wb, ws2, 'Calculation Audit');

  // Trigger browser download
  const dateStr = summary.currentDate.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${fileNamePrefix}_${dateStr || 'Report'}.xlsx`;
  XLSX.writeFile(wb, filename);
}
