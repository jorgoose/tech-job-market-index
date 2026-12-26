import {
  formatMonth,
  indeedSoftwareData,
  jobOpeningsData,
  shiftMonth,
  type JobsSource,
  type MonthlyObservation,
} from "@/lib/data";

export interface YearComparison {
  date: string;
  value: number;
  priorDate: string;
  priorValue: number;
  /** % change from the same month one year earlier */
  pct: number;
}

/**
 * Compare each month with the same month one year earlier. Partial months are
 * left out (they would be compared with a full month), as are months whose
 * year-earlier value was never published.
 */
export function yearOverYear(observations: MonthlyObservation[]): YearComparison[] {
  const complete = observations.filter((d) => !d.partial);
  const byMonth = new Map(complete.map((d) => [d.date, d.value]));
  return complete.flatMap(({ date, value }) => {
    const priorDate = shiftMonth(date, -12);
    const priorValue = byMonth.get(priorDate);
    if (priorValue === undefined) return [];
    return [{ date, value, priorDate, priorValue, pct: (value / priorValue - 1) * 100 }];
  });
}

const jolts = yearOverYear(jobOpeningsData);
const indeed = yearOverYear(indeedSoftwareData);

export const latestYoY: Record<JobsSource, YearComparison> = {
  jolts: jolts[jolts.length - 1],
  indeed: indeed[indeed.length - 1],
};

export interface YoYDatum {
  label: string;
  jolts: number | null;
  indeed: number | null;
}

function buildYoYData(): YoYDatum[] {
  const joltsByMonth = new Map(jolts.map((d) => [d.date, d.pct]));
  const indeedByMonth = new Map(indeed.map((d) => [d.date, d.pct]));
  const last = [latestYoY.jolts.date, latestYoY.indeed.date].sort()[1];
  const rows: YoYDatum[] = [];
  for (let month = jolts[0].date; month <= last; month = shiftMonth(month, 1)) {
    rows.push({
      label: formatMonth(month),
      jolts: joltsByMonth.get(month) ?? null,
      indeed: indeedByMonth.get(month) ?? null,
    });
  }
  return rows;
}

export const yoyData = buildYoYData();

export function formatPct(pct: number) {
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
}
