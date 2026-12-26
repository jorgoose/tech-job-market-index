# Tech Job Market Index

Interactive visualization comparing **JOLTS job openings** in the Information sector (NAICS 51) with **national CS bachelor's degrees conferred** (CIP 11).

## Project Structure

```
├── frontend/          # Next.js app (deployed to Vercel)
│   ├── app/           # App router pages
│   ├── components/    # Chart and table components
│   ├── data/fred/     # Generated FRED data files (one JSON per series)
│   └── lib/data.ts    # Job openings + CS completions datasets
├── scripts/
│   └── refresh-fred.mjs  # Downloads FRED series and writes the data files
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
| `data/fred_software_jobs.csv` | [FRED IHLIDXUSTPSOFTDEVE](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) | The same averages, complete months only, for `visualize.py` |

Each run replaces the full history, so FRED's revisions to past months are picked up. If any download fails or returns something other than data, the script exits with an error and leaves the existing files unchanged.

The "as of" dates in the app come from each file's `lastObservation`, the latest observation date in the FRED series. They show how current the data is, not when it was fetched.

To add a series, add an entry to `SERIES` in the script.

## Data Sources

- **Job Openings**: [FRED JTU5100JOL](https://fred.stlouisfed.org/series/JTU5100JOL) — BLS JOLTS Job Openings: Information Sector, NAICS 51 (Thousands, Not Seasonally Adjusted)
- **Software Job Postings**: [FRED IHLIDXUSTPSOFTDEVE](https://fred.stlouisfed.org/series/IHLIDXUSTPSOFTDEVE) — Indeed Software Development Job Postings Index (Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted)
- **CS Degrees**: [NCES Digest Table 325.35](https://nces.ed.gov/programs/digest/d23/tables/dt23_325.35.asp) / [National Student Clearinghouse](https://www.studentclearinghouse.org/) — National CS bachelor's degrees conferred (CIP 11). 2023-24 estimated from [CRA Taulbee Survey](https://cra.org/resources/taulbee-survey/) growth rate.

## Deploying to Vercel

Set the **Root Directory** to `frontend/` in your Vercel project settings. No other configuration needed.
