# Public Daily NSE Archive Directory (`public/data/`)

This directory is the **single common source of truth** for all daily NSE Futures & Options (F&O) files.

When deployed on **Netlify**, files in this folder are automatically served as static web assets under `https://your-site.netlify.app/data/`. Any user visiting the website can select dates from the 30-Day Calendar without uploading anything!

---

## 📁 File Naming Format

Daily files must follow this standard NSE naming pattern:

```
combineoi_DDMMYYYY.csv   (or .xlsx)
```

### Examples:
- `combineoi_12112026.csv` (12 November 2026)
- `combineoi_13112026.csv` (13 November 2026)
- `combineoi_18112026.csv` (18 November 2026)

---

## ⚡ How to Add New Daily Files (3 Easy Ways)

### Way 1: Use the Automated Helper Script (Recommended)
Simply run in your terminal:
```bash
npm run add-file "C:\path\to\combineoi_18112026.xlsx"
```
* This automatically cleans up empty rows, saves the compact CSV into `public/data/`, and updates `manifest.json`.

### Way 2: Directly via GitHub Web (Zero Code / Non-Tech Friendly)
1. Open your repository on GitHub in your browser.
2. Navigate into `public/data/`.
3. Click **Add file** -> **Upload files**.
4. Drag and drop your `combineoi_DDMMYYYY.xlsx` or `.csv`.
5. Click **Commit changes**.
* Netlify will automatically detect the new commit, re-index `manifest.json` during build, and update the live website in 30 seconds!

### Way 3: Manual Git Commit
Copy your file into `public/data/` and run:
```bash
git add public/data/
git commit -m "Add daily NSE data for 18-Nov-2026"
git push origin main
```

---

## 📋 Manifest File (`manifest.json`)
The application reads `public/data/manifest.json` on startup to know which dates to highlight on the 30-Day Calendar.

`manifest.json` is automatically updated on every build (`npm run build`) via `scripts/update-manifest.cjs`. You do not need to edit it manually.

