export interface RawNSERow {
  date: string;
  isin: string;
  scripName: string;
  symbol: string;
  mwpl: number | string | null;
  openInterest: number | string | null;
  futureEquivalentOI: number | string | null;
  limitForNextDay: number | string | null;
  existingColumnJ?: number | null; // In case previous file already had Column J
  rawValues?: Record<string, any>;
  rowNumber: number;
}

export type UtilisationStatus = 'INCREASED' | 'DECREASED' | 'UNCHANGED' | 'UNMATCHED';

export type BanCategory = 'IN_BAN' | 'BAN_ALERT' | 'NORMAL' | 'EXITING_BAN';

export interface ProcessedStockRow {
  id: string; // normalized scrip name
  scripName: string; // Column C
  symbol: string; // Column D
  isin: string; // Column B
  currentDate: string; // Column A
  previousDate: string | null;

  // Raw current values
  mwpl: number | null; // Column E
  openInterest: number | null; // Column F
  futureEquivalentOI: number | null; // Column G
  limitForNextDay: number | null; // Column H

  // Raw text or invalid notice if not numeric
  mwplRawText?: string;
  limitRawText?: string;

  // Calculated columns
  currentJ: number | null; // Step 1: (H / E) * 100
  previousJ: number | null; // Step 2: Matched Previous J (placed in K)
  differenceL: number | null; // Step 3: L = K - J

  // Analysis flags
  status: UtilisationStatus; // L < 0 -> INCREASED, L > 0 -> DECREASED, L == 0 -> UNCHANGED
  banCategory: BanCategory; // >= 95% IN_BAN, >= 85% BAN_ALERT, etc.
  isMatched: boolean;
  hasErrors: boolean;
  errorReason?: string;

  // Previous raw record for deep audit comparison
  previousRecord?: {
    mwpl: number | null;
    limitForNextDay: number | null;
    openInterest: number | null;
    futureEquivalentOI: number | null;
    calculatedJ: number | null;
    date: string;
  };
}

export interface ComparisonSummary {
  currentDate: string;
  previousDate: string;
  totalCurrentStocks: number;
  totalPreviousStocks: number;
  matchedCount: number;
  increasedCount: number; // L < 0
  decreasedCount: number; // L > 0
  unchangedCount: number; // L == 0
  missingCount: number; // Unmatched / New in current
  avgCurrentMWPLPercent: number;
  avgDifference: number;
  inBanCount: number; // >= 95%
  banAlertCount: number; // >= 85% & < 95%
  topIncreased: ProcessedStockRow[];
  topDecreased: ProcessedStockRow[];
  highestMWPL: ProcessedStockRow[];
}

export interface FileParseResult {
  fileName: string;
  date: string;
  rowCount: number;
  stocks: RawNSERow[];
  errors: string[];
  warnings: string[];
}
