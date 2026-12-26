import allPostings from "@/data/fred/IHLIDXUS.json";
import softwarePostings from "@/data/fred/IHLIDXUSTPSOFTDEVE.json";
import bankingPostings from "@/data/fred/IHLIDXUSTPBAFI.json";
import marketingPostings from "@/data/fred/IHLIDXUSTPMARK.json";
import accountingPostings from "@/data/fred/IHLIDXUSTPACCO.json";
import { formatAsOf, formatMonth, type MonthlyObservation } from "@/lib/data";

/**
 * Each sector's Indeed postings index divided by the all-postings index,
 * rescaled so Feb 2020 = 100. Below 100, the sector's postings have shrunk
 * relative to all postings since Feb 2020.
 */
const BASE_MONTH = "2020-02";

export type ShareKey = "software" | "banking" | "marketing" | "accounting";

const SECTORS = [
  { key: "software", label: "Software Development", color: "#E63946", series: softwarePostings },
  { key: "banking", label: "Banking & Finance", color: "#457B9D", series: bankingPostings },
  { key: "marketing", label: "Marketing", color: "#E09F3E", series: marketingPostings },
  { key: "accounting", label: "Accounting", color: "#2A9D8F", series: accountingPostings },
] as const;

export const SHARE_LINES = SECTORS.map(({ key, label, color }) => ({ key, label, color }));

/** The FRED series behind the chart, for citations. */
export const SHARE_SOURCES = [
  { label: "All Job Postings", series: allPostings },
  ...SECTORS,
].map(({ label, series }) => ({
  label,
  fredSeries: series.series,
  fredUrl: series.url,
  asOf: formatAsOf(series),
}));

export type ShareDatum = {
  date: string;
  label: string;
  /** The month's daily data is still incomplete */
  partial: boolean;
} & Record<ShareKey, number | null>;

function buildShareData(): ShareDatum[] {
  const all: MonthlyObservation[] = allPostings.observations;
  const rows: ShareDatum[] = all.map(({ date, partial }) => ({
    date,
    label: formatMonth(date),
    partial: partial ?? false,
    software: null,
    banking: null,
    marketing: null,
    accounting: null,
  }));

  for (const { key, series } of SECTORS) {
    const observations: MonthlyObservation[] = series.observations;
    const byMonth = new Map(observations.map((d) => [d.date, d]));
    const ratios = all.map(({ date, value }) => {
      const sector = byMonth.get(date);
      return sector ? sector.value / value : null;
    });
    const base = ratios[all.findIndex((d) => d.date === BASE_MONTH)];
    if (!base) throw new Error(`${series.series}: no ${BASE_MONTH} value to index to`);

    rows.forEach((row, i) => {
      const ratio = ratios[i];
      if (ratio === null) return;
      row[key] = Math.round((ratio / base) * 10000) / 100;
      if (byMonth.get(row.date)?.partial) row.partial = true;
    });
  }
  return rows;
}

export const shareData = buildShareData();

/** Newest month with complete data for every series. */
export const latestCompleteShare = shareData.filter((d) => !d.partial).slice(-1)[0];

/** The newest month, when its data is still incomplete. */
export const partialShareMonth = shareData.filter((d) => d.partial).slice(-1)[0]?.label;
