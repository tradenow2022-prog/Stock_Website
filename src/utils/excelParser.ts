import * as XLSX from 'xlsx';
import { RawNSERow, FileParseResult } from '../types';

/**
 * Format Excel dates (handles Date objects, Excel serial dates, and date strings)
 */
export function formatExcelDate(rawDate: any): string {
  if (rawDate === null || rawDate === undefined || rawDate === '') {
    return '';
  }

  // If already Date object
  if (rawDate instanceof Date && !isNaN(rawDate.getTime())) {
    return rawDate.toISOString().split('T')[0];
  }

  // If numeric Excel serial date (e.g. 45608)
  if (typeof rawDate === 'number') {
    try {
      const parsed = XLSX.SSF.parse_date_code(rawDate);
      if (parsed) {
        const y = parsed.y;
        const m = String(parsed.m).padStart(2, '0');
        const d = String(parsed.d).padStart(2, '0');
        return `${d}-${m}-${y}`;
      }
    } catch {
      // Fallback
    }
  }

  const str = String(rawDate).trim();
  return str;
}

/**
 * Parse an uploaded NSE Excel/CSV file ArrayBuffer
 */
export async function parseNSEExcelFile(
  file: File
): Promise<FileParseResult> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, {
    type: 'array',
    cellDates: true,
    cellText: false,
    cellNF: false,
  });

  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error(`Workbook contains no sheets: ${file.name}`);
  }

  const worksheet = workbook.Sheets[firstSheetName];
  // Read as raw 2D array of values
  const rawRows: any[][] = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    blankrows: false,
  });

  if (!rawRows || rawRows.length === 0) {
    throw new Error(`File is empty: ${file.name}`);
  }

  const errors: string[] = [];
  const warnings: string[] = [];

  // Find header row or default to row 0
  let headerRowIndex = -1;
  let colIndexMap = {
    date: 0,
    isin: 1,
    scripName: 2,
    symbol: 3,
    mwpl: 4,
    openInterest: 5,
    futureEquivalentOI: 6,
    limitForNextDay: 7,
    existingJ: -1,
  };

  for (let i = 0; i < Math.min(rawRows.length, 10); i++) {
    const row = rawRows[i];
    if (!Array.isArray(row)) continue;

    const rowStrings = row.map((c) => String(c || '').toLowerCase().trim());

    // Check if row contains keywords for Scrip/Symbol and MWPL
    const hasScrip = rowStrings.some((s) => s.includes('scrip') || s.includes('security') || s.includes('stock'));
    const hasSymbol = rowStrings.some((s) => s.includes('symbol'));
    const hasMWPL = rowStrings.some((s) => s.includes('mwpl'));
    const hasLimit = rowStrings.some((s) => s.includes('limit'));

    if ((hasScrip || hasSymbol) && (hasMWPL || hasLimit)) {
      headerRowIndex = i;
      // Map columns by name if present
      rowStrings.forEach((col, idx) => {
        if (col.includes('date')) colIndexMap.date = idx;
        else if (col.includes('isin')) colIndexMap.isin = idx;
        else if (col.includes('scrip') || col.includes('security') || col.includes('company')) colIndexMap.scripName = idx;
        else if (col.includes('symbol')) colIndexMap.symbol = idx;
        else if (col.includes('mwpl') && !col.includes('%')) colIndexMap.mwpl = idx;
        else if (col.includes('future') && col.includes('oi')) colIndexMap.futureEquivalentOI = idx;
        else if (col.includes('open interest') || col === 'oi') colIndexMap.openInterest = idx;
        else if (col.includes('limit')) colIndexMap.limitForNextDay = idx;
        else if (col.includes('mwpl %') || col.includes('column j') || col === 'j') colIndexMap.existingJ = idx;
      });
      break;
    }
  }

  // If no header row detected, default to standard NSE Column positions:
  // A=0: Date, B=1: ISIN, C=2: Scrip Name, D=3: Symbol, E=4: MWPL, F=5: OI, G=6: Future OI, H=7: Limit Next Day
  const startRow = headerRowIndex >= 0 ? headerRowIndex + 1 : 0;

  const parsedStocks: RawNSERow[] = [];
  let detectedDate = '';

  for (let r = startRow; r < rawRows.length; r++) {
    const row = rawRows[r];
    if (!Array.isArray(row) || row.length === 0) continue;

    const rawScrip = row[colIndexMap.scripName];
    const rawSymbol = row[colIndexMap.symbol];

    // If both scrip and symbol are empty, skip row
    if ((rawScrip === undefined || rawScrip === null || String(rawScrip).trim() === '') &&
        (rawSymbol === undefined || rawSymbol === null || String(rawSymbol).trim() === '')) {
      continue;
    }

    const rawDate = row[colIndexMap.date];
    const formattedDate = formatExcelDate(rawDate);
    if (formattedDate && !detectedDate) {
      detectedDate = formattedDate;
    }

    const isin = String(row[colIndexMap.isin] || '').trim();
    const scripName = String(rawScrip || rawSymbol || '').trim();
    const symbol = String(rawSymbol || rawScrip || '').trim();

    const mwpl = row[colIndexMap.mwpl];
    const openInterest = row[colIndexMap.openInterest];
    const futureEquivalentOI = row[colIndexMap.futureEquivalentOI];
    const limitForNextDay = row[colIndexMap.limitForNextDay];

    let existingColumnJ: number | null = null;
    if (colIndexMap.existingJ >= 0 && row[colIndexMap.existingJ] !== undefined) {
      const parsedJ = Number(row[colIndexMap.existingJ]);
      if (!isNaN(parsedJ)) {
        existingColumnJ = parsedJ;
      }
    }

    parsedStocks.push({
      date: formattedDate || detectedDate,
      isin,
      scripName,
      symbol,
      mwpl,
      openInterest,
      futureEquivalentOI,
      limitForNextDay,
      existingColumnJ,
      rowNumber: r + 1,
    });
  }

  if (parsedStocks.length === 0) {
    warnings.push(`No stock records could be parsed from ${file.name}`);
  }

  return {
    fileName: file.name,
    date: detectedDate || 'Unknown Date',
    rowCount: parsedStocks.length,
    stocks: parsedStocks,
    errors,
    warnings,
  };
}
