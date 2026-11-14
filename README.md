# NSE F&O Daily MWPL Comparison Website

A modern, professional financial analytics dashboard built specifically for Indian Stock Market (NSE) Futures & Options (F&O) Market Wide Position Limit (MWPL) daily comparison and Ban Period tracking.

---

## 🚀 Key Features

### 1. Dual Daily File Upload
- Accepts two daily NSE Excel files:
  - **Previous Trading Day** (e.g. `combineoi_12112026.xlsx`)
  - **Current Trading Day** (e.g. `combineoi_13112026.xlsx`)
- **Dynamic Date Detection**: Dates are extracted directly from **Column A** in the data rows, not guessed from filenames.
- Supports `.xlsx`, `.xls`, and `.csv`.
- Runs **100% locally in your browser** using SheetJS. No sensitive trading files are uploaded to an external server.

---

## 🧮 Exact Calculation Sequence

The application faithfully reproduces the Excel logic:

1. **Step 1: Current Day Column J (MWPL Utilisation %)**
   $$\text{Current J} = \left(\frac{\text{Current Limit for Next Day (Column H)}}{\text{Current MWPL (Column E)}}\right) \times 100$$

2. **Step 2: Previous Day Column K**
   - Matches the stock by **Column C (Scrip Name)** across files.
   - Retrieves the previous trading day's calculated **Column J** and assigns it to **Column K** of the current day:
     $$\text{Current K} = \text{Previous J}$$

3. **Step 3: Column L (Overall Difference - Current Day minus Previous Day)**
   $$\text{Column L} = \text{Column J (Current)} - \text{Column K (Previous)}$$

### Interpretation of Difference $L = J - K$:
| Condition | Value | Interpretation | UI Indicator |
|---|---|---|---|
| $L > 0$ | Current J > Prev K | MWPL utilisation **INCREASED** | 🟢 Emerald Badge |
| $L < 0$ | Current J < Prev K | MWPL utilisation **DECREASED** | 🔴 Rose Badge |
| $L = 0$ | Current J == Prev K | MWPL utilisation **UNCHANGED** | ⚪ Slate Badge |

---

## 🛡️ Regulatory F&O Ban Radar
- **In Ban Period ($\ge 95\%$)**: Highlighted with regulatory warnings. Only square-off trades allowed by NSE.
- **Ban Alert ($85\% - 94.99\%$)**: Danger zone approaching ban threshold.
- **Exiting Ban ($< 80\%$)**: Cooling down.

---

## 📊 Summary Cards & Stock Table
- **8 Metric Cards**: Total Stocks, Matched, Increased, Decreased, Unchanged, Missing, Average MWPL %, Average Difference.
- **Search**: Search by Stock Name (Col C) or NSE Symbol (Col D).
- **Sorting**: Alphabetical by Stock Name (default), Highest MWPL %, Largest Increase (most negative L), Largest Decrease (most positive L), Limit, OI.
- **Filters**: Quick filter pills for All, Increased, Decreased, Unchanged, Ban Alert, In Ban, and Missing comparisons.
- **Stock Detail Modal**: Click any stock to view its full mathematical formula breakdown and day-by-day comparison.
- **Interactive Charts**: Donut distribution and bar charts for top movers and highest MWPL stocks.

---

## 📥 2-Sheet Excel Export
Click **Export Excel** in the top navigation to download a processed `.xlsx` workbook containing:
1. **Sheet 1: Final Analysis**: Columns A–H + Current J + Previous K + Difference L + Status.
2. **Sheet 2: Calculation Audit**: Side-by-side comparison of Previous and Current values, calculated percentages, matching audit, and step-by-step formulas.

---

## 🛠️ Tech Stack & Local Execution
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS (Dark navy trading terminal design)
- **Excel Parsing & Export**: SheetJS (`xlsx`)
- **Charts**: Recharts
- **Icons**: Lucide React

### Running Locally:
```bash
npm install
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your web browser.
