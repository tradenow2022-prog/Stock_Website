import { RawNSERow, ProcessedStockRow, ComparisonSummary, UtilisationStatus, BanCategory } from '../types';

/**
 * Normalizes stock scrip name for consistent matching
 * Trims leading/trailing whitespace, converts multiple spaces to single space, converts to uppercase
 */
export function normalizeScripName(name: string | null | undefined): string {
  if (!name) return '';
  return name.trim().replace(/\s+/g, ' ').toUpperCase();
}

/**
 * Normalizes NSE symbol
 */
export function normalizeSymbol(symbol: string | null | undefined): string {
  if (!symbol) return '';
  return symbol.trim().toUpperCase();
}

/**
 * Safely parse a numeric value from Excel cell (handling strings, numbers, commas, and edge cases)
 * Returns { value: number | null, rawText?: string, isTextOnly: boolean }
 */
export function parseExcelNumber(val: any): { value: number | null; rawText?: string; isTextOnly: boolean } {
  if (val === null || val === undefined || val === '') {
    return { value: null, isTextOnly: false };
  }

  if (typeof val === 'number') {
    if (isNaN(val) || !isFinite(val)) {
      return { value: null, isTextOnly: true, rawText: String(val) };
    }
    return { value: val, isTextOnly: false };
  }

  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === '') {
      return { value: null, isTextOnly: false };
    }

    // Check for common non-numeric market indicators like "No Fresh Positions", "N/A", "-", etc.
    const cleaned = trimmed.replace(/,/g, '');
    const num = Number(cleaned);

    if (isNaN(num)) {
      return { value: null, rawText: trimmed, isTextOnly: true };
    }

    return { value: num, isTextOnly: false };
  }

  return { value: null, isTextOnly: false };
}

/**
 * Step 1: Calculate MWPL utilisation percentage (Column J)
 * Formula: J = (H / E) * 100
 * Limit for Next Day (H) / MWPL (E) * 100
 */
export function calculateMWPLPercentage(
  limitForNextDay: number | null,
  mwpl: number | null
): { j: number | null; error?: string } {
  if (limitForNextDay === null || mwpl === null) {
    return { j: null, error: 'Missing numeric data for Limit (H) or MWPL (E)' };
  }

  if (mwpl === 0) {
    return { j: null, error: 'Division by zero: MWPL (E) is 0' };
  }

  if (mwpl < 0) {
    return { j: null, error: 'Invalid MWPL: Negative value' };
  }

  const j = (limitForNextDay / mwpl) * 100;
  return { j };
}

/**
 * Determine F&O Ban category based on current MWPL utilisation percentage
 * NSE rule: >= 95% enters ban period; < 80% exits ban period
 */
export function getBanCategory(j: number | null): BanCategory {
  if (j === null) return 'NORMAL';
  if (j >= 95.0) return 'IN_BAN';
  if (j >= 85.0) return 'BAN_ALERT';
  if (j >= 80.0 && j < 85.0) return 'EXITING_BAN';
  return 'NORMAL';
}

/**
 * Process Previous Day rows to calculate or extract J for each stock
 */
export interface PreviousStockMapItem {
  raw: RawNSERow;
  calculatedJ: number | null;
  mwpl: number | null;
  limit: number | null;
  openInterest: number | null;
  futureEquivalentOI: number | null;
  symbol: string;
  scripName: string;
  hasErrors: boolean;
  errorReason?: string;
}

export function buildPreviousStockMap(previousRows: RawNSERow[]): {
  map: Map<string, PreviousStockMapItem>;
  duplicates: string[];
} {
  const map = new Map<string, PreviousStockMapItem>();
  const duplicates: string[] = [];

  for (const row of previousRows) {
    const normName = normalizeScripName(row.scripName);
    if (!normName) continue;

    if (map.has(normName)) {
      duplicates.push(normName);
    }

    const mwplParsed = parseExcelNumber(row.mwpl);
    const limitParsed = parseExcelNumber(row.limitForNextDay);
    const oiParsed = parseExcelNumber(row.openInterest);
    const futureOiParsed = parseExcelNumber(row.futureEquivalentOI);

    let calculatedJ: number | null = null;
    let hasErrors = false;
    let errorReason: string | undefined;

    // Check if previous file already contained Column J
    if (row.existingColumnJ !== undefined && row.existingColumnJ !== null && typeof row.existingColumnJ === 'number') {
      calculatedJ = row.existingColumnJ;
    } else {
      if (mwplParsed.isTextOnly || limitParsed.isTextOnly) {
        hasErrors = true;
        errorReason = `Non-numeric text found in previous file: ${mwplParsed.rawText || limitParsed.rawText}`;
      } else {
        const res = calculateMWPLPercentage(limitParsed.value, mwplParsed.value);
        calculatedJ = res.j;
        if (res.error) {
          hasErrors = true;
          errorReason = res.error;
        }
      }
    }

    map.set(normName, {
      raw: row,
      calculatedJ,
      mwpl: mwplParsed.value,
      limit: limitParsed.value,
      openInterest: oiParsed.value,
      futureEquivalentOI: futureOiParsed.value,
      symbol: normalizeSymbol(row.symbol),
      scripName: row.scripName,
      hasErrors,
      errorReason,
    });
  }

  return { map, duplicates };
}

/**
 * Main calculation routine matching Current Day and Previous Day
 * Follows exact steps:
 * 1. Current J = (Current H / Current E) * 100
 * 2. Current K = Matched Previous Day's J
 * 3. Current L = J - K (Current Day - Previous Day)
 * 4. Sort results alphabetically by Column C (Scrip Name)
 */
export function calculateComparison(
  currentRows: RawNSERow[],
  previousRows: RawNSERow[],
  currentDateFallback = 'Current Day',
  previousDateFallback = 'Previous Day'
): {
  processed: ProcessedStockRow[];
  summary: ComparisonSummary;
  warnings: string[];
  mismatches: string[];
} {
  const warnings: string[] = [];
  const mismatches: string[] = [];

  const { map: prevMap, duplicates: prevDuplicates } = buildPreviousStockMap(previousRows);
  if (prevDuplicates.length > 0) {
    warnings.push(`Duplicate stock names found in previous day file: ${prevDuplicates.join(', ')}`);
  }

  const processed: ProcessedStockRow[] = [];
  const seenCurrentNames = new Set<string>();

  // Extract dates from Column A if present
  let resolvedCurrentDate = currentDateFallback;
  let resolvedPreviousDate = previousDateFallback;

  if (currentRows.length > 0 && currentRows[0].date) {
    resolvedCurrentDate = String(currentRows[0].date);
  }
  if (previousRows.length > 0 && previousRows[0].date) {
    resolvedPreviousDate = String(previousRows[0].date);
  }

  for (const row of currentRows) {
    const normName = normalizeScripName(row.scripName);
    if (!normName) continue;

    if (seenCurrentNames.has(normName)) {
      warnings.push(`Duplicate stock name in current file: ${row.scripName}`);
    }
    seenCurrentNames.add(normName);

    const normSymbol = normalizeSymbol(row.symbol);
    const mwplParsed = parseExcelNumber(row.mwpl);
    const limitParsed = parseExcelNumber(row.limitForNextDay);
    const oiParsed = parseExcelNumber(row.openInterest);
    const futureOiParsed = parseExcelNumber(row.futureEquivalentOI);

    let currentJ: number | null = null;
    let hasErrors = false;
    let errorReason: string | undefined;

    if (mwplParsed.isTextOnly || limitParsed.isTextOnly) {
      hasErrors = true;
      errorReason = `Text value present: "${mwplParsed.rawText || limitParsed.rawText}"`;
    } else {
      const calcResult = calculateMWPLPercentage(limitParsed.value, mwplParsed.value);
      currentJ = calcResult.j;
      if (calcResult.error) {
        hasErrors = true;
        errorReason = calcResult.error;
      }
    }

    // Step 2: Match stock in previous day map using Column C
    const matchedPrev = prevMap.get(normName);
    let previousJ: number | null = null;
    let isMatched = false;

    if (matchedPrev) {
      isMatched = true;
      previousJ = matchedPrev.calculatedJ;

      // Secondary validation using Column D (NSE Symbol)
      if (normSymbol && matchedPrev.symbol && normSymbol !== matchedPrev.symbol) {
        mismatches.push(
          `Symbol mismatch for "${row.scripName}": Current has "${row.symbol}", Previous has "${matchedPrev.raw.symbol}"`
        );
      }
    }

    // Step 3: Calculate L = J - K (Current Day - Previous Day)
    let differenceL: number | null = null;
    let status: UtilisationStatus = 'UNMATCHED';

    if (currentJ !== null && previousJ !== null) {
      differenceL = currentJ - previousJ; // FORMULA: L = J - K (Current - Previous)

      // Note interpretation:
      // L > 0 -> Current J > Previous K -> INCREASED utilisation (positive diff)
      // L < 0 -> Current J < Previous K -> DECREASED utilisation (negative diff)
      // L === 0 -> UNCHANGED
      const roundedDiff = Number(differenceL.toFixed(6));
      if (roundedDiff > 0) {
        status = 'INCREASED';
      } else if (roundedDiff < 0) {
        status = 'DECREASED';
      } else {
        status = 'UNCHANGED';
      }
    } else if (!isMatched) {
      status = 'UNMATCHED';
    }

    const banCategory = getBanCategory(currentJ);

    processed.push({
      id: normName,
      scripName: row.scripName,
      symbol: row.symbol || 'N/A',
      isin: row.isin || 'N/A',
      currentDate: row.date ? String(row.date) : resolvedCurrentDate,
      previousDate: matchedPrev?.raw.date ? String(matchedPrev.raw.date) : (isMatched ? resolvedPreviousDate : null),
      mwpl: mwplParsed.value,
      openInterest: oiParsed.value,
      futureEquivalentOI: futureOiParsed.value,
      limitForNextDay: limitParsed.value,
      mwplRawText: mwplParsed.rawText,
      limitRawText: limitParsed.rawText,
      currentJ,
      previousJ,
      differenceL,
      status,
      banCategory,
      isMatched,
      hasErrors,
      errorReason,
      previousRecord: matchedPrev
        ? {
            mwpl: matchedPrev.mwpl,
            limitForNextDay: matchedPrev.limit,
            openInterest: matchedPrev.openInterest,
            futureEquivalentOI: matchedPrev.futureEquivalentOI,
            calculatedJ: matchedPrev.calculatedJ,
            date: matchedPrev.raw.date ? String(matchedPrev.raw.date) : resolvedPreviousDate,
          }
        : undefined,
    });
  }

  // STEP 4: Sort alphabetically by Column C (Scrip Name)
  processed.sort((a, b) => a.scripName.localeCompare(b.scripName, undefined, { sensitivity: 'base' }));

  // Generate Summary Metrics
  let matchedCount = 0;
  let increasedCount = 0;
  let decreasedCount = 0;
  let unchangedCount = 0;
  let missingCount = 0;
  let sumCurrentJ = 0;
  let validJCount = 0;
  let sumDiff = 0;
  let validDiffCount = 0;
  let inBanCount = 0;
  let banAlertCount = 0;

  for (const item of processed) {
    if (item.isMatched) {
      matchedCount++;
    } else {
      missingCount++;
    }

    if (item.status === 'INCREASED') increasedCount++;
    else if (item.status === 'DECREASED') decreasedCount++;
    else if (item.status === 'UNCHANGED') unchangedCount++;

    if (item.currentJ !== null) {
      sumCurrentJ += item.currentJ;
      validJCount++;

      if (item.currentJ >= 95.0) inBanCount++;
      else if (item.currentJ >= 85.0) banAlertCount++;
    }

    if (item.differenceL !== null) {
      sumDiff += item.differenceL;
      validDiffCount++;
    }
  }

  const avgCurrentMWPLPercent = validJCount > 0 ? sumCurrentJ / validJCount : 0;
  const avgDifference = validDiffCount > 0 ? sumDiff / validDiffCount : 0;

  // All increased stocks sorted descending by positive difference L (Current J - Previous K)
  const validDiffStocks = processed.filter((s) => s.differenceL !== null);
  const topIncreased = [...validDiffStocks]
    .filter((s) => s.status === 'INCREASED')
    .sort((a, b) => (b.differenceL! - a.differenceL!)); // largest positive L first (e.g. +15.2% before +2.1%)

  // All decreased stocks sorted descending by magnitude of decrease (most negative L first)
  const topDecreased = [...validDiffStocks]
    .filter((s) => s.status === 'DECREASED')
    .sort((a, b) => (a.differenceL! - b.differenceL!)); // most negative L first (e.g. -12.5% before -1.2%)

  // All stocks sorted by highest current MWPL % (approaching 95% threshold)
  const highestMWPL = [...processed]
    .filter((s) => s.currentJ !== null)
    .sort((a, b) => (b.currentJ! - a.currentJ!));

  const summary: ComparisonSummary = {
    currentDate: resolvedCurrentDate,
    previousDate: resolvedPreviousDate,
    totalCurrentStocks: processed.length,
    totalPreviousStocks: previousRows.length,
    matchedCount,
    increasedCount,
    decreasedCount,
    unchangedCount,
    missingCount,
    avgCurrentMWPLPercent,
    avgDifference,
    inBanCount,
    banAlertCount,
    topIncreased,
    topDecreased,
    highestMWPL,
  };

  return { processed, summary, warnings, mismatches };
}
