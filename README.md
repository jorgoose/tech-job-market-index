# Tech Job Market Index

Interactive visualization of **open tech jobs** tracked weekly by TrueUp, alongside a comparison of **JOLTS job openings** in the Information sector (NAICS 51) with **national CS bachelor's degrees conferred** (CIP 11). It also shows year-over-year changes, software's share of all Indeed job postings, recent-graduate unemployment, and the junior share of openings at ten large tech companies.

## Project Structure

```
├── frontend/          # Next.js app (deployed to Vercel)
│   ├── app/           # App router pages
│   ├── components/    # Chart and table components
│   ├── data/fred/     # Generated FRED data files (one JSON per series)
│   ├── data/trueup/   # Generated TrueUp data file
│   ├── data/revelio/  # Revelio Labs figures, entered by hand
│   ├── lib/data.ts    # Job openings + CS completions datasets
│   ├── lib/yoy.ts     # Year-over-year changes
│   ├── lib/postingsShare.ts     # Sector postings relative to all postings
│   ├── lib/gradUnemployment.ts  # Recent-graduate unemployment dataset
│   └── lib/trueup.ts  # TrueUp open tech jobs dataset + paused check
├── scripts/
│   ├── refresh-fred.mjs   # Downloads FRED series and writes the data files
│   └── import-trueup.mjs  # Builds the TrueUp data file from its CSV (manual)
├── .github/workflows/
│   └── refresh-data.yml  # Weekly scheduled refresh
├── visualize.py       # Python script for static matplotlib chart
├── data/              # Raw CSV data
└── output/            # Generated charts (git-ignored)
```

## Running Locally

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Python Visualization

```bash
pip install -r requirements.txt
python visualize.py
```

Generates `output/jobs_vs_enrollment.png`.

## Refreshing the FRED Data

[`.github/workflows/refresh-data.yml`](.github/workflows/refresh-data.yml) runs `scripts/refresh-fred.mjs` every Monday and commits the data files if they changed. It can also be started manually from the Actions tab.

To refresh locally (Node 20+, no API key or `npm install` needed):

```bash
node scripts/refresh-fred.mjs   # or, from frontend/: npm run refresh-data
```

The script writes these files. Don't edit them by hand:

| File | Source | Contents |
| --- | --- | --- |
| `frontend/data/fred/JTU5100JOL.json` | [FRED JTU5100JOL](https://fred.stlouisfed.org/series/JTU5100JOL) | Monthly values from 2018-01 |
| `frontend/data/fred/IHLIDXUSTPSOFTDEVE.json` | [FRED IHLIDXUSTPSOFTDEVE](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) | Monthly averages of the daily index; an incomplete latest month is marked `"partial": true` |
| `frontend/data/fred/IHLIDXUS.json` | [FRED IHLIDXUS](https://fred.stlouisfed.org/series/IHLIDXUS) | Monthly averages, as above |
| `frontend/data/fred/IHLIDXUSTPBAFI.json` | [FRED IHLIDXUSTPBAFI](https://fred.stlouisfed.org/series/IHLIDXUSTPBAFI) | Monthly averages, as above |
| `frontend/data/fred/IHLIDXUSTPMARK.json` | [FRED IHLIDXUSTPMARK](https://fred.stlouisfed.org/series/IHLIDXUSTPMARK) | Monthly averages, as above |
| `frontend/data/fred/IHLIDXUSTPACCO.json` | [FRED IHLIDXUSTPACCO](https://fred.stlouisfed.org/series/IHLIDXUSTPACCO) | Monthly averages, as above |
| `frontend/data/fred/CGBD2024.json` | [FRED CGBD2024](https://fred.stlouisfed.org/series/CGBD2024) | Monthly values from 2000-01; months FRED has no value for are left out |
| `data/fred_software_jobs.csv` | [FRED IHLIDXUSTPSOFTDEVE](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) | The `IHLIDXUSTPSOFTDEVE` averages, complete months only, for `visualize.py` |

Each run replaces the full history, so FRED's revisions to past months are picked up. If any download fails or returns something other than data, the script exits with an error and leaves the existing files unchanged.

The "as of" dates in the app come from each file's `lastObservation`, the latest observation date in the FRED series. They show how current the data is, not when it was fetched.

To add a series, add an entry to `SERIES` in the script.

## Updating the TrueUp Data

trueup.io returns HTTP 403 to automated fetches, so TrueUp's weekly series is a stored snapshot taken from an Internet Archive copy of the page. It is updated by hand and is deliberately not part of the scheduled refresh, which would only fail with a 403.

To update it:

1. Open [trueup.io/job-trend](https://trueup.io/job-trend), or a [copy in the Internet Archive](https://web.archive.org/web/*/https://www.trueup.io/job-trend), in a browser. The full weekly series is in the page source, in the `__NEXT_DATA__` JSON under `props.pageProps.open_jobs_over_time`.
2. Copy the weekly values into `data/trueup_open_tech_jobs.csv` (`date,open_tech_jobs`, oldest first). Copy them exactly. Never estimate a value or fill a gap: if TrueUp has no value for a week, leave that week out.
3. In `scripts/import-trueup.mjs`, set `RETRIEVED_VIA` to the URL you copied from and `SNAPSHOT_DATE` to the date of that copy (today, if you used the live page).
4. Run `node scripts/import-trueup.mjs` to regenerate `frontend/data/trueup/open_tech_jobs.json`. Don't edit that file by hand.

The page shows an "Updates paused" flag when the latest observation is more than three weeks old. The flag is rechecked against the current date daily and clears once newer data is added. As of the November 22, 2026 snapshot, the latest observation is November 11, 2026 (281,328).

## Data Sources

- **Open Tech Jobs**: [TrueUp](https://trueup.io/job-trend) — Weekly count of open tech jobs from 2022-01-01, stored from the [Internet Archive snapshot of November 22, 2026](https://web.archive.org/web/20261122082955/https://www.trueup.io/job-trend) because trueup.io returns HTTP 403 to automated fetches. [Updated manually](#updating-the-trueup-data).
- **Job Openings**: [FRED JTU5100JOL](https://fred.stlouisfed.org/series/JTU5100JOL) — BLS JOLTS Job Openings: Information Sector, NAICS 51 (Thousands, Not Seasonally Adjusted)
- **Software Job Postings**: [FRED IHLIDXUSTPSOFTDEVE](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) — Indeed Software Development Job Postings Index (Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted)
- **All Job Postings**: [FRED IHLIDXUS](https://fred.stlouisfed.org/series/IHLIDXUS) — Indeed Job Postings Index, all US postings (Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted). The denominator for each sector's share of postings.
- **Comparison Sectors**: [FRED IHLIDXUSTPBAFI](https://fred.stlouisfed.org/series/IHLIDXUSTPBAFI) (Banking and Finance), [FRED IHLIDXUSTPMARK](https://fred.stlouisfed.org/series/IHLIDXUSTPMARK) (Marketing), [FRED IHLIDXUSTPACCO](https://fred.stlouisfed.org/series/IHLIDXUSTPACCO) (Accounting) — Indeed Job Postings Indices (Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted)
- **Recent-Graduate Unemployment**: [FRED CGBD2024](https://fred.stlouisfed.org/series/CGBD2024) — Unemployment Rate, College Graduates, Bachelor's Degree, 20 to 24 years (Percent, Not Seasonally Adjusted)
- **Junior vs. Experienced Openings**: [Revelio Labs](https://www.reveliolabs.com/blog/entry-level-jobs-fab-10-openings) — "Entry-level and junior jobs fell to 28% of openings at the FAB 10", by Miles Jennings, published December 22, 2026, updated December 24, 2026. US openings in an average week of each fall, 2023 to 2026; counts are approximate as published. Stored in `frontend/data/revelio/fab10_openings.json` and not part of the scheduled refresh.
- **CS Degrees**: [NCES Digest Table 325.35](https://nces.ed.gov/programs/digest/d23/tables/dt23_325.35.asp) / [National Student Clearinghouse](https://www.studentclearinghouse.org/) — National CS bachelor's degrees conferred (CIP 11). 2023-24 estimated from [CRA Taulbee Survey](https://cra.org/resources/taulbee-survey/) growth rate.

## Deploying to Vercel

Set the **Root Directory** to `frontend/` in your Vercel project settings. No other configuration needed.
