#!/usr/bin/env node
/**
 * Refresh the FRED data files from FRED's public CSV endpoint (no API key).
 *
 * Usage: node scripts/refresh-fred.mjs   (Node 20+, no dependencies)
 *
 * Every series is downloaded and validated before anything is written, so a
 * failed fetch exits non-zero and leaves the existing files untouched. Output
 * depends only on the FRED data: unchanged data produces no diff.
 */
import { mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const JSON_DIR = path.join(ROOT, "frontend", "data", "fred");

/**
 * To add a series, add an entry here.
 *   frequency  "Monthly" keeps observations as published; "Daily" averages
 *              them per calendar month.
 *   start      optional "YYYY-MM"; earlier months are dropped.
 *   csv        optional repo-relative path that also receives the complete
 *              months as date,index_value rows (read by visualize.py).
 */
const SERIES = [
  {
    id: "JTU5100JOL",
    title: "JOLTS Job Openings: Information",
    units: "Thousands, Not Seasonally Adjusted",
    frequency: "Monthly",
    start: "2018-01",
  },
  {
    id: "IHLIDXUSTPSOFTDEVE",
    title: "Software Development Job Postings on Indeed in the United States",
    units: "Index, Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted",
    frequency: "Daily",
    csv: "data/fred_software_jobs.csv",
  },
  {
    id: "IHLIDXUS",
    title: "Job Postings on Indeed in the United States",
    units: "Index, Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted",
    frequency: "Daily",
  },
  {
    id: "IHLIDXUSTPBAFI",
    title: "Banking and Finance Job Postings on Indeed in the United States",
    units: "Index, Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted",
    frequency: "Daily",
  },
  {
    id: "IHLIDXUSTPMARK",
    title: "Marketing Job Postings on Indeed in the United States",
    units: "Index, Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted",
    frequency: "Daily",
  },
  {
    id: "IHLIDXUSTPACCO",
    title: "Accounting Job Postings on Indeed in the United States",
    units: "Index, Feb 1 2020 = 100, 7-Day Average, Seasonally Adjusted",
    frequency: "Daily",
  },
  {
    id: "CGBD2024",
    title: "Unemployment Rate - College Graduates - Bachelor's Degree, 20 to 24 years",
    units: "Percent, Not Seasonally Adjusted",
    frequency: "Monthly",
  },
];

/** Parse a FRED CSV into [{ date: "YYYY-MM-DD", value }], skipping missing values. */
function parseCsv(id, text) {
  const [header, ...rows] = text.trim().split(/\r?\n/);
  if (header !== `observation_date,${id}`) {
    throw new Error(`${id}: not a FRED CSV (starts with ${JSON.stringify(header.slice(0, 80))})`);
  }

  const observations = [];
  for (const row of rows) {
    const [date, raw, ...extra] = row.split(",");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || raw === undefined || extra.length) {
      throw new Error(`${id}: malformed row ${JSON.stringify(row)}`);
    }
    // FRED marks missing values as "." or an empty cell.
    if (raw === "." || raw === "") continue;
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      throw new Error(`${id}: non-numeric value in row ${JSON.stringify(row)}`);
    }
    observations.push({ date, value });
  }
  return observations;
}

/** Average daily observations per calendar month, rounded to 2 decimals. */
function monthlyAverages(daily) {
  const months = new Map();
  for (const { date, value } of daily) {
    const key = date.slice(0, 7);
    const month = months.get(key) ?? { sum: 0, count: 0 };
    month.sum += value;
    month.count += 1;
    months.set(key, month);
  }
  const averages = Array.from(months, ([date, { sum, count }]) => ({
    date,
    value: Math.round((sum / count) * 100) / 100,
  }));

  // The newest month is partial until its last calendar day is published.
  const [year, month, day] = daily.at(-1).date.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day < daysInMonth) averages.at(-1).partial = true;

  return averages;
}

async function loadSeries({ id, title, units, frequency, start = "" }) {
  const response = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${id}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`);

  const source = parseCsv(id, await response.text()).filter(({ date }) => date.slice(0, 7) >= start);
  if (source.length === 0) throw new Error(`${id}: no observations`);

  return {
    series: id,
    title,
    url: `https://fred.stlouisfed.org/series/${id}`,
    units,
    frequency,
    lastObservation: source.at(-1).date,
    observations:
      frequency === "Daily"
        ? monthlyAverages(source)
        : source.map(({ date, value }) => ({ date: date.slice(0, 7), value })),
  };
}

function toCsv({ observations }) {
  const rows = observations
    .filter(({ partial }) => !partial)
    .map(({ date, value }) => `${date}-01,${value.toFixed(2)}`);
  return ["date,index_value", ...rows, ""].join("\n");
}

const results = await Promise.all(SERIES.map(loadSeries));

const files = SERIES.flatMap(({ id, csv }, i) => {
  const outputs = [
    { file: path.join(JSON_DIR, `${id}.json`), content: `${JSON.stringify(results[i], null, 2)}\n` },
  ];
  if (csv) outputs.push({ file: path.join(ROOT, csv), content: toCsv(results[i]) });
  return outputs;
});

// Write everything to temp files first so an I/O error can't truncate good data.
await mkdir(JSON_DIR, { recursive: true });
await Promise.all(files.map(({ file, content }) => writeFile(`${file}.tmp`, content)));
for (const { file } of files) await rename(`${file}.tmp`, file);

for (const { series, observations, lastObservation } of results) {
  console.log(`${series}: ${observations.length} months, last observation ${lastObservation}`);
}
