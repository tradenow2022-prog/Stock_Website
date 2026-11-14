import * as XLSX from 'xlsx';
import { RawNSERow } from '../types';

export const SAMPLE_PREVIOUS_DATE = '12-Nov-2026';
export const SAMPLE_CURRENT_DATE = '13-Nov-2026';

// Raw Master Seed for realistic NSE F&O Stocks
interface StockSeed {
  name: string;
  symbol: string;
  isin: string;
  mwpl: number;
  prevJ: number; // Previous Day J%
  currJ: number; // Current Day J%
  oiMultiplier?: number;
}

const STOCK_SEEDS: StockSeed[] = [
  // 1. Exact prompt sample: 360 ONE WAM LIMITED
  { name: '360 ONE WAM LIMITED', symbol: '360ONE', isin: 'INE466L01038', mwpl: 57218515, prevJ: 87.0547426825, currJ: 87.1490355875, oiMultiplier: 0.86 },
  { name: 'ABB INDIA LIMITED', symbol: 'ABB', isin: 'INE117A01022', mwpl: 31804200, prevJ: 72.0, currJ: 75.0, oiMultiplier: 0.65 },
  { name: 'ACC LIMITED', symbol: 'ACC', isin: 'INE012A01025', mwpl: 28450000, prevJ: 82.0, currJ: 79.0, oiMultiplier: 0.64 },
  { name: 'RELIANCE INDUSTRIES LTD', symbol: 'RELIANCE', isin: 'INE002A01018', mwpl: 245000000, prevJ: 71.0, currJ: 74.0, oiMultiplier: 0.60 },
  { name: 'HDFC BANK LIMITED', symbol: 'HDFCBANK', isin: 'INE040A01034', mwpl: 450000000, prevJ: 68.0, currJ: 68.0, oiMultiplier: 0.63 },
  { name: 'STEEL AUTHORITY OF INDIA LTD', symbol: 'SAIL', isin: 'INE114A01011', mwpl: 185000000, prevJ: 94.5, currJ: 96.2, oiMultiplier: 0.93 }, // IN BAN
  { name: 'TATA CHEMICALS LIMITED', symbol: 'TATACHEM', isin: 'INE571A01038', mwpl: 45000000, prevJ: 93.0, currJ: 95.6, oiMultiplier: 0.92 }, // IN BAN
  { name: 'ZEE ENTERTAINMENT ENTERPRISES', symbol: 'ZEEL', isin: 'INE256A01028', mwpl: 88000000, prevJ: 95.5, currJ: 93.0, oiMultiplier: 0.91 },
  { name: 'BANDHAN BANK LIMITED', symbol: 'BANDHANBNK', isin: 'INE545U01014', mwpl: 140000000, prevJ: 90.0, currJ: 92.5, oiMultiplier: 0.88 }, // BAN ALERT
  { name: 'STATE BANK OF INDIA', symbol: 'SBIN', isin: 'INE062A01020', mwpl: 320000000, prevJ: 77.0, currJ: 75.0, oiMultiplier: 0.66 },
  { name: 'AXIS BANK LIMITED', symbol: 'AXISBANK', isin: 'INE238A01034', mwpl: 210000000, prevJ: 79.0, currJ: 82.0, oiMultiplier: 0.67 },
  { name: 'ICICI BANK LIMITED', symbol: 'ICICIBANK', isin: 'INE090A01021', mwpl: 380000000, prevJ: 73.0, currJ: 71.0, oiMultiplier: 0.63 },
  { name: 'TATA STEEL LIMITED', symbol: 'TATASTEEL', isin: 'INE192A01025', mwpl: 420000000, prevJ: 78.0, currJ: 80.0, oiMultiplier: 0.70 },
  { name: 'COAL INDIA LIMITED', symbol: 'COALINDIA', isin: 'INE522F01014', mwpl: 190000000, prevJ: 65.0, currJ: 64.0, oiMultiplier: 0.58 },
  { name: 'LARSEN & TOUBRO LIMITED', symbol: 'LT', isin: 'INE018A01030', mwpl: 95000000, prevJ: 70.0, currJ: 73.0, oiMultiplier: 0.62 },
  { name: 'INFOSYS LIMITED', symbol: 'INFY', isin: 'INE009A01021', mwpl: 260000000, prevJ: 72.0, currJ: 72.0, oiMultiplier: 0.62 },
  { name: 'BHARTI AIRTEL LIMITED', symbol: 'BHARTIARTL', isin: 'INE121J01017', mwpl: 290000000, prevJ: 71.0, currJ: 73.0, oiMultiplier: 0.61 },
  { name: 'GRASIM INDUSTRIES LTD', symbol: 'GRASIM', isin: 'INE047A01021', mwpl: 62000000, prevJ: 75.0, currJ: 73.0, oiMultiplier: 0.61 },
  
  // Top Gainers / Increases (L > 0)
  { name: 'ADANI ENTERPRISES LIMITED', symbol: 'ADANIENT', isin: 'INE423A01024', mwpl: 92000000, prevJ: 70.0, currJ: 85.5, oiMultiplier: 0.82 },
  { name: 'HINDALCO INDUSTRIES LIMITED', symbol: 'HINDALCO', isin: 'INE038A01020', mwpl: 165000000, prevJ: 74.0, currJ: 88.0, oiMultiplier: 0.85 },
  { name: 'BAJAJ FINANCE LIMITED', symbol: 'BAJFINANCE', isin: 'INE296A01024', mwpl: 48000000, prevJ: 72.0, currJ: 85.0, oiMultiplier: 0.81 },
  { name: 'NATIONAL ALUMINIUM CO LTD', symbol: 'NATIONALUM', isin: 'INE139A01034', mwpl: 135000000, prevJ: 84.0, currJ: 96.5, oiMultiplier: 0.94 }, // IN BAN
  { name: 'VEDANTA LIMITED', symbol: 'VEDL', isin: 'INE205A01025', mwpl: 220000000, prevJ: 86.0, currJ: 97.2, oiMultiplier: 0.95 }, // IN BAN
  { name: 'BIOCON LIMITED', symbol: 'BIOCON', isin: 'INE376G01013', mwpl: 110000000, prevJ: 87.5, currJ: 96.8, oiMultiplier: 0.94 }, // IN BAN
  { name: 'ADANI PORTS & SEZ LTD', symbol: 'ADANIPORTS', isin: 'INE742F01042', mwpl: 155000000, prevJ: 68.0, currJ: 80.5, oiMultiplier: 0.77 },
  { name: 'BAJAJ FINSERV LIMITED', symbol: 'BAJAJFINSV', isin: 'INE918I01026', mwpl: 125000000, prevJ: 65.0, currJ: 76.8, oiMultiplier: 0.73 },
  { name: 'TATA MOTORS LIMITED', symbol: 'TATAMOTORS', isin: 'INE155A01022', mwpl: 280000000, prevJ: 64.0, currJ: 75.0, oiMultiplier: 0.71 },
  { name: 'JSW STEEL LIMITED', symbol: 'JSWSTEEL', isin: 'INE019A01038', mwpl: 195000000, prevJ: 71.0, currJ: 81.5, oiMultiplier: 0.78 },
  { name: 'ASHOK LEYLAND LIMITED', symbol: 'ASHOKLEY', isin: 'INE208A01029', mwpl: 215000000, prevJ: 75.0, currJ: 85.2, oiMultiplier: 0.82 },
  { name: 'TVS MOTOR COMPANY LIMITED', symbol: 'TVSMOTOR', isin: 'INE494B01023', mwpl: 38000000, prevJ: 66.0, currJ: 76.0, oiMultiplier: 0.72 },
  { name: 'HINDUSTAN PETROLEUM CORP', symbol: 'HPCL', isin: 'INE094A01015', mwpl: 105000000, prevJ: 79.0, currJ: 88.8, oiMultiplier: 0.85 },
  { name: 'MARUTI SUZUKI INDIA LTD', symbol: 'MARUTI', isin: 'INE585B01010', mwpl: 24000000, prevJ: 58.0, currJ: 67.5, oiMultiplier: 0.64 },
  { name: 'TATA POWER CO LIMITED', symbol: 'TATAPOWER', isin: 'INE245A01021', mwpl: 245000000, prevJ: 77.0, currJ: 86.2, oiMultiplier: 0.83 },
  { name: 'BHARAT FORGE LIMITED', symbol: 'BHARATFORG', isin: 'INE465A01025', mwpl: 42000000, prevJ: 68.0, currJ: 77.0, oiMultiplier: 0.74 },
  { name: 'MAHINDRA & MAHINDRA LTD', symbol: 'M&M', isin: 'INE101A01026', mwpl: 108000000, prevJ: 62.0, currJ: 71.0, oiMultiplier: 0.68 },
  { name: 'TITAN COMPANY LIMITED', symbol: 'TITAN', isin: 'INE280A01028', mwpl: 64000000, prevJ: 73.0, currJ: 81.8, oiMultiplier: 0.78 },
  { name: 'WIPRO LIMITED', symbol: 'WIPRO', isin: 'INE075A01022', mwpl: 385000000, prevJ: 78.0, currJ: 86.4, oiMultiplier: 0.83 },
  { name: 'SUN PHARMACEUTICAL IND LTD', symbol: 'SUNPHARMA', isin: 'INE044A01036', mwpl: 175000000, prevJ: 54.0, currJ: 62.4, oiMultiplier: 0.59 },
  { name: 'CIPLA LIMITED', symbol: 'CIPLA', isin: 'INE059A01026', mwpl: 72000000, prevJ: 66.0, currJ: 74.2, oiMultiplier: 0.71 },
  { name: 'JINDAL STEEL & POWER LTD', symbol: 'JINDALSTEL', isin: 'INE749A01030', mwpl: 85000000, prevJ: 70.0, currJ: 78.0, oiMultiplier: 0.75 },
  { name: 'NMDC LIMITED', symbol: 'NMDC', isin: 'INE584A01023', mwpl: 230000000, prevJ: 68.0, currJ: 76.0, oiMultiplier: 0.73 },
  { name: 'OIL & NATURAL GAS CORP', symbol: 'ONGC', isin: 'INE213A01029', mwpl: 360000000, prevJ: 67.0, currJ: 75.0, oiMultiplier: 0.71 },
  { name: 'BHARAT PETROLEUM CORP LTD', symbol: 'BPCL', isin: 'INE029A01011', mwpl: 160000000, prevJ: 71.0, currJ: 78.8, oiMultiplier: 0.75 },
  { name: 'GAIL (INDIA) LIMITED', symbol: 'GAIL', isin: 'INE129A01019', mwpl: 340000000, prevJ: 65.0, currJ: 72.8, oiMultiplier: 0.70 },
  { name: 'ASIAN PAINTS LIMITED', symbol: 'ASIANPAINT', isin: 'INE021A01026', mwpl: 78000000, prevJ: 60.0, currJ: 67.5, oiMultiplier: 0.65 },
  { name: 'BAJAJ AUTO LIMITED', symbol: 'BAJAJ-AUTO', isin: 'INE917I01010', mwpl: 22000000, prevJ: 55.0, currJ: 62.5, oiMultiplier: 0.60 },
  { name: 'EICHER MOTORS LIMITED', symbol: 'EICHERMOT', isin: 'INE066A01021', mwpl: 21000000, prevJ: 63.0, currJ: 70.5, oiMultiplier: 0.67 },
  { name: 'POWER GRID CORP OF INDIA', symbol: 'POWERGRID', isin: 'INE752E01010', mwpl: 410000000, prevJ: 58.0, currJ: 65.2, oiMultiplier: 0.62 },
  { name: 'INDIAN OIL CORP LIMITED', symbol: 'IOC', isin: 'INE242A01010', mwpl: 480000000, prevJ: 63.0, currJ: 70.0, oiMultiplier: 0.67 },
  { name: 'HCL TECHNOLOGIES LIMITED', symbol: 'HCLTECH', isin: 'INE860A01027', mwpl: 190000000, prevJ: 62.0, currJ: 68.8, oiMultiplier: 0.66 },
  { name: 'TECH MAHINDRA LIMITED', symbol: 'TECHM', isin: 'INE669C01036', mwpl: 80000000, prevJ: 70.0, currJ: 76.5, oiMultiplier: 0.73 },
  { name: 'HERO MOTOCORP LIMITED', symbol: 'HEROMOTOCO', isin: 'INE158A01026', mwpl: 16000000, prevJ: 59.0, currJ: 65.5, oiMultiplier: 0.63 },
  { name: 'NTPC LIMITED', symbol: 'NTPC', isin: 'INE733E01010', mwpl: 460000000, prevJ: 60.0, currJ: 66.2, oiMultiplier: 0.63 },
  { name: 'ITC LIMITED', symbol: 'ITC', isin: 'INE154A01025', mwpl: 790000000, prevJ: 69.0, currJ: 75.0, oiMultiplier: 0.72 },
  { name: 'DR. REDDY\'S LABORATORIES', symbol: 'DRREDDY', isin: 'INE089A01023', mwpl: 14000000, prevJ: 61.0, currJ: 66.8, oiMultiplier: 0.64 },
  { name: 'TATA CONSULTANCY SERVICES', symbol: 'TCS', isin: 'INE467B01029', mwpl: 290000000, prevJ: 55.0, currJ: 60.5, oiMultiplier: 0.58 },
  { name: 'HINDUSTAN UNILEVER LIMITED', symbol: 'HINDUNILVR', isin: 'INE030A01027', mwpl: 185000000, prevJ: 52.0, currJ: 57.0, oiMultiplier: 0.55 },

  // Top Losers / Decreases (L < 0)
  { name: 'PUNJAB NATIONAL BANK', symbol: 'PNB', isin: 'INE160A01022', mwpl: 620000000, prevJ: 85.0, currJ: 71.5, oiMultiplier: 0.69 }, // -13.5%
  { name: 'ESCORTS KUBOTA LIMITED', symbol: 'ESCORTS', isin: 'INE042A01014', mwpl: 11000000, prevJ: 88.0, currJ: 75.5, oiMultiplier: 0.72 }, // -12.5%
  { name: 'CANARA BANK', symbol: 'CANBK', isin: 'INE476A01014', mwpl: 310000000, prevJ: 80.0, currJ: 68.0, oiMultiplier: 0.65 }, // -12.0%
  { name: 'INDUSIND BANK LIMITED', symbol: 'INDUSINDBK', isin: 'INE095A01012', mwpl: 68000000, prevJ: 78.0, currJ: 66.5, oiMultiplier: 0.64 }, // -11.5%
  { name: 'BANK OF BARODA', symbol: 'BANKBARODA', isin: 'INE028A01039', mwpl: 440000000, prevJ: 82.0, currJ: 70.8, oiMultiplier: 0.68 }, // -11.2%
  { name: 'DLF LIMITED', symbol: 'DLF', isin: 'INE271C01023', mwpl: 175000000, prevJ: 86.0, currJ: 75.0, oiMultiplier: 0.72 }, // -11.0%
  { name: 'CHOLAMANDALAM INV & FIN', symbol: 'CHOLAFIN', isin: 'INE121A01024', mwpl: 74000000, prevJ: 81.0, currJ: 70.2, oiMultiplier: 0.67 }, // -10.8%
  { name: 'FEDERAL BANK LIMITED', symbol: 'FEDERALBNK', isin: 'INE171A01029', mwpl: 195000000, prevJ: 76.0, currJ: 65.5, oiMultiplier: 0.63 }, // -10.5%
  { name: 'AU SMALL FINANCE BANK LTD', symbol: 'AUBANK', isin: 'INE949L01017', mwpl: 58000000, prevJ: 79.0, currJ: 68.5, oiMultiplier: 0.66 }, // -10.5%
  { name: 'KOTAK MAHINDRA BANK LTD', symbol: 'KOTAKBANK', isin: 'INE237A01028', mwpl: 170000000, prevJ: 72.0, currJ: 61.8, oiMultiplier: 0.59 }, // -10.2%
  { name: 'AMBUJA CEMENTS LIMITED', symbol: 'AMBUJACEM', isin: 'INE079A01024', mwpl: 180000000, prevJ: 82.0, currJ: 72.0, oiMultiplier: 0.69 }, // -10.0%
  { name: 'GODREJ PROPERTIES LIMITED', symbol: 'GODREJPROP', isin: 'INE484J01027', mwpl: 25000000, prevJ: 84.0, currJ: 74.0, oiMultiplier: 0.71 }, // -10.0%
  { name: 'HINDUSTAN AERONAUTICS LTD', symbol: 'HAL', isin: 'INE066F01012', mwpl: 31000000, prevJ: 83.0, currJ: 73.2, oiMultiplier: 0.70 }, // -9.8%
  { name: 'VOLTAS LIMITED', symbol: 'VOLTAS', isin: 'INE226A01021', mwpl: 32000000, prevJ: 76.0, currJ: 66.4, oiMultiplier: 0.64 }, // -9.6%
  { name: 'MUTHOOT FINANCE LIMITED', symbol: 'MUTHOOTFIN', isin: 'INE414G01012', mwpl: 35000000, prevJ: 83.0, currJ: 73.5, oiMultiplier: 0.70 }, // -9.5%
  { name: 'BHARAT ELECTRONICS LTD', symbol: 'BEL', isin: 'INE263A01024', mwpl: 490000000, prevJ: 79.0, currJ: 69.8, oiMultiplier: 0.67 }, // -9.2%
  { name: 'HDFC LIFE INSURANCE CO', symbol: 'HDFCLIFE', isin: 'INE795G01014', mwpl: 145000000, prevJ: 69.0, currJ: 60.0, oiMultiplier: 0.58 }, // -9.0%
  { name: 'OBEROI REALTY LIMITED', symbol: 'OBEROIRLTY', isin: 'INE871I01024', mwpl: 29000000, prevJ: 78.0, currJ: 69.1, oiMultiplier: 0.66 }, // -8.9%
  { name: 'ICICI PRUDENTIAL LIFE', symbol: 'ICICIPRULI', isin: 'INE726G01019', mwpl: 88000000, prevJ: 70.0, currJ: 61.2, oiMultiplier: 0.59 }, // -8.8%
  { name: 'SHRIRAM FINANCE LIMITED', symbol: 'SHRIRAMFIN', isin: 'INE721A01013', mwpl: 36000000, prevJ: 77.0, currJ: 68.3, oiMultiplier: 0.66 }, // -8.7%
  { name: 'SIEMENS LIMITED', symbol: 'SIEMENS', isin: 'INE003A01024', mwpl: 29000000, prevJ: 75.0, currJ: 66.5, oiMultiplier: 0.64 }, // -8.5%
  { name: 'ULTRATECH CEMENT LIMITED', symbol: 'ULTRACEMCO', isin: 'INE481G01011', mwpl: 23000000, prevJ: 74.0, currJ: 65.8, oiMultiplier: 0.63 }, // -8.2%
  { name: 'CUMMINS INDIA LIMITED', symbol: 'CUMMINSIND', isin: 'INE299A01018', mwpl: 26000000, prevJ: 71.0, currJ: 63.0, oiMultiplier: 0.61 }, // -8.0%
  { name: 'SBI LIFE INSURANCE CO LTD', symbol: 'SBILIFE', isin: 'INE123W01016', mwpl: 89000000, prevJ: 65.0, currJ: 57.0, oiMultiplier: 0.55 }, // -8.0%
  { name: 'PIDILITE INDUSTRIES LTD', symbol: 'PIDILITIND', isin: 'INE318A01026', mwpl: 39000000, prevJ: 68.0, currJ: 60.2, oiMultiplier: 0.58 }, // -7.8%
  { name: 'BERGER PAINTS INDIA LTD', symbol: 'BERGEPAINT', isin: 'INE463A01038', mwpl: 92000000, prevJ: 72.0, currJ: 64.4, oiMultiplier: 0.62 }, // -7.6%
  { name: 'DIVI\'S LABORATORIES LTD', symbol: 'DIVISLAB', isin: 'INE361B01024', mwpl: 21000000, prevJ: 67.0, currJ: 59.5, oiMultiplier: 0.57 }, // -7.5%
  { name: 'APOLLO HOSPITALS ENTERPR', symbol: 'APOLLOHOSP', isin: 'INE437A01024', mwpl: 13000000, prevJ: 69.0, currJ: 61.6, oiMultiplier: 0.59 }, // -7.4%
  { name: 'LUPIN LIMITED', symbol: 'LUPIN', isin: 'INE326A01037', mwpl: 44000000, prevJ: 73.0, currJ: 66.0, oiMultiplier: 0.63 }, // -7.0%
  { name: 'TORRENT PHARMACEUTICALS', symbol: 'TORNTPHARM', isin: 'INE685A01028', mwpl: 28000000, prevJ: 71.0, currJ: 64.2, oiMultiplier: 0.62 }, // -6.8%
  { name: 'AUROBINDO PHARMA LTD', symbol: 'AUROPHARMA', isin: 'INE406A01037', mwpl: 56000000, prevJ: 75.0, currJ: 68.5, oiMultiplier: 0.66 }, // -6.5%
  { name: 'PERSISTENT SYSTEMS LTD', symbol: 'PERSISTENT', isin: 'INE262H01013', mwpl: 16000000, prevJ: 70.0, currJ: 63.8, oiMultiplier: 0.61 }, // -6.2%
  { name: 'LTIMINDTREE LIMITED', symbol: 'LTIM', isin: 'INE214T01019', mwpl: 27000000, prevJ: 68.0, currJ: 62.0, oiMultiplier: 0.60 }, // -6.0%
  { name: 'COFORGE LIMITED', symbol: 'COFORGE', isin: 'INE591G01017', mwpl: 11500000, prevJ: 72.0, currJ: 66.2, oiMultiplier: 0.64 }, // -5.8%
  { name: 'MPHASIS LIMITED', symbol: 'MPHASIS', isin: 'INE356A01018', mwpl: 17000000, prevJ: 69.0, currJ: 63.5, oiMultiplier: 0.61 }, // -5.5%
];

// Generate previous rows
export const SAMPLE_PREVIOUS_ROWS: RawNSERow[] = STOCK_SEEDS.map((seed, idx) => {
  // If 360 ONE, use exact prompt limit
  const limit = seed.symbol === '360ONE'
    ? 49811460
    : Math.round((seed.prevJ / 100) * seed.mwpl);

  const oi = Math.round(seed.mwpl * (seed.oiMultiplier || 0.65));
  const futureOi = Math.round(oi * 1.02);

  return {
    date: SAMPLE_PREVIOUS_DATE,
    isin: seed.isin,
    scripName: seed.name,
    symbol: seed.symbol,
    mwpl: seed.mwpl,
    openInterest: oi,
    futureEquivalentOI: futureOi,
    limitForNextDay: limit,
    rowNumber: idx + 2,
  };
});

// Also add a stock exclusive to previous file to test missing comparison
SAMPLE_PREVIOUS_ROWS.push({
  date: SAMPLE_PREVIOUS_DATE,
  isin: 'INE216A01030',
  scripName: 'PREVIOUS EXCLUSIVE STOCK LTD',
  symbol: 'PREVONLY',
  mwpl: 15000000,
  openInterest: 8000000,
  futureEquivalentOI: 8100000,
  limitForNextDay: 10500000,
  rowNumber: SAMPLE_PREVIOUS_ROWS.length + 2,
});

// Generate current rows (with order scrambled to prove matching by Column C!)
// Shuffle the array deterministically
const shuffledSeeds = [...STOCK_SEEDS].sort((a, b) => {
  // Scramble order by hashing symbol letters
  const hashA = a.symbol.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const hashB = b.symbol.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return hashA - hashB;
});

export const SAMPLE_CURRENT_ROWS: RawNSERow[] = shuffledSeeds.map((seed, idx) => {
  // If 360 ONE, use exact prompt limit
  const limit = seed.symbol === '360ONE'
    ? 49865384
    : Math.round((seed.currJ / 100) * seed.mwpl);

  const oi = Math.round(seed.mwpl * ((seed.oiMultiplier || 0.65) + 0.02));
  const futureOi = Math.round(oi * 1.02);

  return {
    date: SAMPLE_CURRENT_DATE,
    isin: seed.isin,
    scripName: seed.name,
    symbol: seed.symbol,
    mwpl: seed.mwpl,
    openInterest: oi,
    futureEquivalentOI: futureOi,
    limitForNextDay: limit,
    rowNumber: idx + 2,
  };
});

// Edge Case 1: Newly listed stock (missing in previous day)
SAMPLE_CURRENT_ROWS.push({
  date: SAMPLE_CURRENT_DATE,
  isin: 'INE999X01099',
  scripName: 'NEWLY LISTED DERIVATIVE LTD',
  symbol: 'NEWSTOCK',
  mwpl: 50000000,
  openInterest: 22000000,
  futureEquivalentOI: 22500000,
  limitForNextDay: 35000000,
  rowNumber: SAMPLE_CURRENT_ROWS.length + 2,
});

// Edge Case 2: Restricted contract with text "No Fresh Positions"
SAMPLE_CURRENT_ROWS.push({
  date: SAMPLE_CURRENT_DATE,
  isin: 'INE888Y01088',
  scripName: 'RESTRICTED CONTRACTS CORP',
  symbol: 'RESTRICT',
  mwpl: 10000000,
  openInterest: 9800000,
  futureEquivalentOI: 9800000,
  limitForNextDay: 'No Fresh Positions',
  rowNumber: SAMPLE_CURRENT_ROWS.length + 2,
});

/**
 * Creates Excel file Blobs for download so user can inspect or upload real files
 */
export function createSampleWorkbook(rows: RawNSERow[], sheetName = 'NSE_FO_Data'): Blob {
  const wb = XLSX.utils.book_new();

  const data: any[] = [
    [
      'Date',
      'ISIN',
      'Scrip Name',
      'NSE Symbol',
      'MWPL',
      'Open Interest',
      'Future Equivalent Open Interest',
      'Limit for Next Day',
    ],
  ];

  for (const row of rows) {
    data.push([
      row.date,
      row.isin,
      row.scripName,
      row.symbol,
      row.mwpl,
      row.openInterest,
      row.futureEquivalentOI,
      row.limitForNextDay,
    ]);
  }

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [
    { wch: 14 },
    { wch: 15 },
    { wch: 32 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 20 },
    { wch: 18 },
  ];

  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export function downloadSampleFile(type: 'previous' | 'current'): void {
  const rows = type === 'previous' ? SAMPLE_PREVIOUS_ROWS : SAMPLE_CURRENT_ROWS;
  const fileName = type === 'previous' ? 'combineoi_12112026.xlsx' : 'combineoi_13112026.xlsx';
  const blob = createSampleWorkbook(rows, type === 'previous' ? '12-Nov-2026' : '13-Nov-2026');

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
