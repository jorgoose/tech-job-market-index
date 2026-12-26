import dynamic from "next/dynamic";
import { getSummaryStats, JOBS_SOURCES } from "@/lib/data";
import { formatDay, isTrueUpPaused, latestTrueUp, trueUp } from "@/lib/trueup";

// Re-render daily so the TrueUp status flag tracks the current date between deploys.
export const revalidate = 86400;

const TrueUpChart = dynamic(() => import("@/components/TrueUpChart"), {
  ssr: false,
});

const JobsEnrollmentChart = dynamic(
  () => import("@/components/JobsEnrollmentChart"),
  { ssr: false }
);

const CompletionsTable = dynamic(
  () => import("@/components/CompletionsTable"),
  { ssr: false }
);

function formatDate(dateStr: string) {
  const [yyyy, mm] = dateStr.split("-").map(Number);
  return new Date(yyyy, mm - 1, 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function Home() {
  const stats = getSummaryStats();
  const trueUpDate = formatDay(latestTrueUp.date);
  return (
    <main className="max-w-6xl mx-auto px-4 py-6 sm:py-10">
      {/* Header */}
      <header className="mb-6 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
          Tech Job Market Index
        </h1>
        <p className="mt-2 text-lg text-gray-500">
          Open tech jobs tracked by TrueUp, plus JOLTS and Indeed job postings
          vs. national CS bachelor&apos;s degrees conferred
        </p>
      </header>

      {/* Headline: TrueUp open tech jobs */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-8 mb-10">
        <h2 className="text-xl font-semibold mb-1">Open Tech Jobs</h2>
        <p className="text-sm text-gray-400 mb-4">
          Weekly count from{" "}
          <a
            href={trueUp.sourceUrl}
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            TrueUp
          </a>
          , stored from a{" "}
          <a
            href={trueUp.retrievedVia}
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            {`snapshot of ${formatDay(trueUp.snapshotDate)}`}
          </a>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-6">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-4xl sm:text-5xl font-bold tracking-tight text-red-600">
              {latestTrueUp.value.toLocaleString("en-US")}
            </span>
            <span className="text-gray-500">{`as of ${trueUpDate}`}</span>
          </p>
          {isTrueUpPaused(Date.now()) && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800">
              {`Updates paused: last TrueUp data point ${trueUpDate}`}
            </p>
          )}
        </div>
        <TrueUpChart />
      </section>

      {/* Job postings vs. degrees chart */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-8 mb-10">
        <h2 className="text-xl font-semibold mb-1">
          Job Postings vs. CS Bachelor&apos;s Degrees
        </h2>
        <p className="text-sm text-gray-400 mb-4">
          Toggle between two job market data sources, overlaid with national CS bachelor&apos;s completions ({" "}
          <a href="https://nces.ed.gov/programs/digest/d23/tables/dt23_325.35.asp" className="underline hover:text-gray-600" target="_blank" rel="noopener noreferrer">NCES CIP 11</a>
          )
        </p>
        <JobsEnrollmentChart />
      </section>

      {/* Key Insights */}
      <section className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-10">
        <InsightCard
          value={`${stats.peakValue}K`}
          label="Peak JOLTS Openings"
          detail={`${formatDate(stats.peakDate)} — +${Math.round(stats.peakVsPrePandemicPct)}% vs. 2019 avg`}
          color="red"
        />
        <InsightCard
          value={`${stats.latestValue}K`}
          label="Latest JOLTS Openings"
          detail={`${formatDate(stats.latestDate)} — ${Math.round(stats.latestVsPrePandemicPct)}% vs. 2019 avg`}
          color="red"
        />
        <InsightCard
          value={`+${Math.round(stats.completionsGrowthPct)}%`}
          label="CS Bachelor's Growth"
          detail={`National bachelor's degrees, ${stats.completionsFirstYear} to ${stats.completionsLastYear}`}
          color="blue"
        />
      </section>

      {/* Completions Table */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-8 mb-10">
        <h2 className="text-xl font-semibold mb-1">
          CS Bachelor&apos;s Degrees Conferred
        </h2>
        <p className="text-sm text-gray-400 mb-6">
          National totals — CIP 11 (Computer &amp; Information Sciences), bachelor&apos;s level only
        </p>
        <CompletionsTable />
      </section>

      {/* Sources */}
      <footer className="text-xs text-gray-400 space-y-1 pb-8">
        <p className="font-semibold text-gray-500">Data Sources</p>
        <p>
          Open Tech Jobs:{" "}
          <a
            href={trueUp.sourceUrl}
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            {trueUp.source}
          </a>{" "}
          — Weekly, {`as of ${trueUpDate}`}. TrueUp blocks automated fetches, so
          this is a manually updated{" "}
          <a
            href={trueUp.retrievedVia}
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            {`snapshot of ${formatDay(trueUp.snapshotDate)}`}
          </a>
        </p>
        <p>
          Job Data (Source 1):{" "}
          <a
            href={JOBS_SOURCES.jolts.fredUrl}
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            FRED {JOBS_SOURCES.jolts.fredSeries}
          </a>{" "}
          — BLS JOLTS Job Openings: Information Sector, NAICS 51
          (Thousands, NSA), {`as of ${JOBS_SOURCES.jolts.asOf}`}
        </p>
        <p>
          Job Data (Source 2):{" "}
          <a
            href={JOBS_SOURCES.indeed.fredUrl}
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            FRED {JOBS_SOURCES.indeed.fredSeries}
          </a>{" "}
          — Indeed Software Development Job Postings Index
          (Feb 2020 = 100, Seasonally Adjusted),{" "}
          {`as of ${JOBS_SOURCES.indeed.asOf}`}
        </p>
        <p>
          CS Degrees:{" "}
          <a
            href="https://nces.ed.gov/programs/digest/d23/tables/dt23_325.35.asp"
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            NCES Digest Table 325.35
          </a>
          {" / "}
          <a
            href="https://www.studentclearinghouse.org/nscblog/computer-science-has-highest-increase-in-bachelors-earners/"
            className="underline hover:text-gray-600"
            target="_blank"
            rel="noopener noreferrer"
          >
            National Student Clearinghouse
          </a>{" "}
          — National CS bachelor&apos;s degrees conferred (CIP 11)
        </p>
        <p>
          Note: JOLTS data is not seasonally adjusted — use the 3-month
          moving average toggle to smooth noise. Indeed data is already
          seasonally adjusted. Completions are interpolated monthly from
          spring commencement anchor points. 2023-28 estimated/projected
          using Taulbee&apos;s measured −4.3% YoY bachelor&apos;s degree production
          decline at PhD-granting CS depts.
        </p>
      </footer>
    </main>
  );
}

function InsightCard({
  value,
  label,
  detail,
  color,
}: {
  value: string;
  label: string;
  detail: string;
  color: "red" | "blue";
}) {
  const accent = color === "red" ? "text-red-600" : "text-blue-700";
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <p className={`text-3xl font-bold ${accent}`}>{value}</p>
      <p className="font-semibold text-gray-700 mt-1">{label}</p>
      <p className="text-sm text-gray-400 mt-0.5">{detail}</p>
    </div>
  );
}
