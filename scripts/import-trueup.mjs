#!/usr/bin/env node
/**
 * Build frontend/data/trueup/open_tech_jobs.json from data/trueup_open_tech_jobs.csv.
 *
 * Usage: node scripts/import-trueup.mjs   (Node 20+, no dependencies)
 *
 * TrueUp is updated by hand: trueup.io answers automated fetches with HTTP 403,
 * so this script never touches the network and is not part of the scheduled
 * refresh. Observations are copied from the CSV as they are; missing weeks stay
 * missing. See "Updating the TrueUp Data" in the README.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Where the CSV values were read, and the date of that copy. Update both with the CSV.
const RETRIEVED_VIA = "https://web.archive.org/web/20261122082955/https://www.trueup.io/job-trend";
const SNAPSHOT_DATE = "2026-11-22";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CSV_FILE = path.join(ROOT, "data", "trueup_open_tech_jobs.csv");
const JSON_FILE = path.join(ROOT, "frontend", "data", "trueup", "open_tech_jobs.json");

const [header, ...rows] = (await readFile(CSV_FILE, "utf8")).trim().split(/\r?\n/);
if (header !== "date,open_tech_jobs") {
  throw new Error(`Unexpected CSV header ${JSON.stringify(header)}`);
}
if (rows.length === 0) throw new Error("CSV has no observations");

let previous = "";
const observations = rows.map((row) => {
  const match = /^(\d{4}-\d{2}-\d{2}),(\d+)$/.exec(row);
  if (!match || Number.isNaN(Date.parse(match[1]))) {
    throw new Error(`Malformed row ${JSON.stringify(row)}`);
  }
  const [, date, value] = match;
  if (date <= previous) throw new Error(`${date} is a duplicate or out of order`);
  previous = date;
  return { date, value: Number(value) };
});

const series = {
  source: "TrueUp Open Tech Jobs",
  sourceUrl: "https://trueup.io/job-trend",
  retrievedVia: RETRIEVED_VIA,
  snapshotDate: SNAPSHOT_DATE,
  frequency: "Weekly",
  lastObservation: previous,
  note: "TrueUp blocks automated fetches (HTTP 403), so this is a stored snapshot that is updated manually. Values are exactly as published, with no estimated or filled-in weeks.",
  observations,
};

await mkdir(path.dirname(JSON_FILE), { recursive: true });
await writeFile(JSON_FILE, `${JSON.stringify(series, null, 2)}\n`);
console.log(`${series.source}: ${observations.length} weeks, last observation ${series.lastObservation}`);
