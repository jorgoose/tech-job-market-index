import dynamic from "next/dynamic";
import JuniorShareTable from "@/components/JuniorShareTable";
import fab10 from "@/data/revelio/fab10_openings.json";
import { formatMonth, getSummaryStats, JOBS_SOURCES } from "@/lib/data";
import {
  gradMissingMonths,
  gradUnemployment,
  gradYearComparison,
} from "@/lib/gradUnemployment";
import {
  latestCompleteShare,
  partialShareMonth,
  SHARE_SOURCES,
} from "@/lib/postingsShare";
import { formatDay, isTrueUpPaused, latestTrueUp, trueUp } from "@/lib/trueup";
import { formatPct, latestYoY } from "@/lib/yoy";

// Re-render daily so the TrueUp status flag tracks the current date between deploys.
export const revalidate = 86400;

const TrueUpChart = dynamic(() => import("@/components/TrueUpChart"), {
  ssr: false,
});

const JobsEnrollmentChart = dynamic(
  () => import("@/components/JobsEnrollmentChart"),
  { ssr: false }
);

const YoYChart = dynamic(() => import("@/components/YoYChart"), {
  ssr: false,
});

const PostingsShareChart = dynamic(
  () => import("@/components/PostingsShareChart"),
  { ssr: false }
);

const GradUnemploymentChart = dynamic(
  () => import("@/components/GradUnemploymentChart"),
  { ssr: false }
);

const CompletionsTable = dynamic(
  () => import("@/components/CompletionsTable"),
  { ssr: false }
);

export default function Home() {
  const stats = getSummaryStats();
  const trueUpDate = formatDay(latestTrueUp.date);
  const { jolts, indeed } = latestYoY;
  const softwareShare = latestCompleteShare.software;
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

      {/* Year-over-year change */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-8 mb-10">
        <h2 className="text-xl font-semibold mb-1">
          Year-over-Year Change in Job Postings
        </h2>
        <p className="text-sm text-gray-400 mb-4">
          % change from the same month one year earlier. Comparing like months
          keeps regular seasonal dips, such as December&apos;s, from reading as
          a downturn.
        </p>
        <div className="grid sm:grid-cols-2 gap-4 mb-6 text-sm">
          <div>
            <p className="font-semibold text-gray-700">
              {`${formatMonth(jolts.date)}: ${jolts.value}K vs ${formatMonth(jolts.priorDate)}: ${jolts.priorValue}K (${formatPct(jolts.pct)})`}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              JOLTS Information openings (
              <SourceLink href={JOBS_SOURCES.jolts.fredUrl}>
                {`FRED ${JOBS_SOURCES.jolts.fredSeries}`}
              </SourceLink>
              ), not seasonally adjusted, not smoothed,{" "}
              {`as of ${JOBS_SOURCES.jolts.asOf}`}
            </p>
          </div>
          <div>
            <p className="font-semibold text-gray-700">
              {`${formatMonth(indeed.date)}: ${indeed.value.toFixed(1)} vs ${formatMonth(indeed.priorDate)}: ${indeed.priorValue.toFixed(1)} (${formatPct(indeed.pct)})`}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Indeed Software Dev index, Feb 2020 = 100 (
              <SourceLink href={JOBS_SOURCES.indeed.fredUrl}>
                {`FRED ${JOBS_SOURCES.indeed.fredSeries}`}
              </SourceLink>
              ), seasonally adjusted, monthly average,{" "}
              {`as of ${JOBS_SOURCES.indeed.asOf}`}
              {JOBS_SOURCES.indeed.latestMonthPartial &&
                " (the incomplete latest month is left out)"}
            </p>
          </div>
        </div>
        <YoYChart />
      </section>

      {/* Key Insights */}
      <section className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-10">
        <InsightCard
          value={`${stats.peakValue}K`}
          label="Peak JOLTS Openings"
          detail={`${formatMonth(stats.peakDate)} — +${Math.round(stats.peakVsPrePandemicPct)}% vs. 2019 avg`}
          color="red"
        />
        <InsightCard
          value={`${stats.latestValue}K`}
          label="Latest JOLTS Openings"
          detail={`${formatMonth(stats.latestDate)} — ${Math.round(stats.latestVsPrePandemicPct)}% vs. 2019 avg`}
          color="red"
        />
        <InsightCard
          value={`+${Math.round(stats.completionsGrowthPct)}%`}
          label="CS Bachelor's Growth"
          detail={`National bachelor's degrees, ${stats.completionsFirstYear} to ${stats.completionsLastYear}`}
          color="blue"
        />
      </section>

      {/* Software's share of all postings */}
      <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-8 mb-10">
        <h2 className="text-xl font-semibold mb-1">
          Software&apos;s Share of Job Postings
        </h2>
        <p className="text-sm text-gray-400 mb-3">
          Indeed&apos;s software development postings index divided by its index
          of all US postings, rescaled so Feb 2020 = 100. A falling line means
          software postings shrank relative to all postings. This is a relative
          index, not the percentage of postings that are for software jobs.
          Banking &amp; finance, marketing and accounting are calculated the
          same way for comparison. If AI is replacing software work in
          particular, software should fall further than the other fields, but
          the chart alone can&apos;t show the cause.
        </p>
        {softwareShare !== null && (
          <p className="text-sm font-semibold text-gray-700 mb-3">
            {`${latestCompleteShare.label}: ${softwareShare.toFixed(1)}, so software's share of postings is ${Math.abs(softwareShare - 100).toFixed(1)}% ${softwareShare < 100 ? "below" : "above"} its Feb 2020 level`}
          </p>
        )}
        <p className="text-xs text-gray-400 mb-4">
          Monthly averages of daily, seasonally adjusted indices.{" "}
          {partialShareMonth &&
            `${partialShareMonth} is a partial month, marked with a hollow dot. `}
          Sources:{" "}
          {SHARE_SOURCES.map(({ label, fredSeries, fredUrl, asOf }, i) => (
            <span key={fredSeries}>
              {i > 0 && "; "}
              {`${label}, `}
              <SourceLink href={fredUrl}>{`FRED ${fredSeries}`}</SourceLink>
              {` (as of ${asOf})`}
            </span>
          ))}
        </p>
        <PostingsShareChart />
      </section>

      {/* Early-career: graduate unemployment + junior vs. senior openings */}
      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 min-w-0">
          <h2 className="text-xl font-semibold mb-1">
            Unemployment: Recent College Graduates (20-24)
          </h2>
          <p className="text-sm text-gray-400 mb-3">
            Unemployment rate for people aged 20 to 24 with a bachelor&apos;s
            degree, in all majors
          </p>
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-bold text-blue-700">
              {`${gradUnemployment.latest.value.toFixed(1)}%`}
            </span>
            <span className="text-sm text-gray-500">
              {`as of ${gradUnemployment.asOf}`}
              {gradYearComparison &&
                `, vs ${gradYearComparison.priorValue.toFixed(1)}% in ${formatMonth(gradYearComparison.priorDate)}`}
            </span>
          </p>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            <SourceLink href={gradUnemployment.fredUrl}>
              {`FRED ${gradUnemployment.fredSeries}`}
            </SourceLink>
            {" — "}Percent, monthly, not seasonally adjusted, so compare the
            same month across years.
            {gradMissingMonths.length > 0 &&
              ` FRED has no value for ${gradMissingMonths.join(", ")}.`}
          </p>
          <GradUnemploymentChart />
        </section>

        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 md:p-6 min-w-0">
          <h2 className="text-xl font-semibold mb-1">
            Entry-level &amp; junior share of openings at the FAB 10 (Revelio
            Labs)
          </h2>
          <p className="text-sm text-gray-400 mb-4">
            US job openings in an average week of each fall. The share fell
            mostly because experienced openings grew, while junior openings
            changed little.
          </p>
          <JuniorShareTable />
          <p className="text-xs text-gray-400 mt-3">
            {`FAB 10: ${fab10.companies.join(", ")}. Counts are approximate as published, so rows may not add up exactly. Source: ${fab10.author}, `}
            <SourceLink href={fab10.sourceUrl}>{`“${fab10.title}”`}</SourceLink>
            {`, ${fab10.source}, published ${formatDay(fab10.published)}, updated ${formatDay(fab10.updated)}.`}
          </p>
        </section>
      </div>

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
          Share of Postings:{" "}
          {SHARE_SOURCES.map(({ label, fredSeries, fredUrl, asOf }, i) => (
            <span key={fredSeries}>
              {i > 0 && "; "}
              <SourceLink href={fredUrl}>{`FRED ${fredSeries}`}</SourceLink>
              {` (${label}, as of ${asOf})`}
            </span>
          ))}{" "}
          — Indeed Job Postings Indices (Feb 2020 = 100, Seasonally Adjusted)
        </p>
        <p>
          Graduate Unemployment:{" "}
          <SourceLink href={gradUnemployment.fredUrl}>
            {`FRED ${gradUnemployment.fredSeries}`}
          </SourceLink>{" "}
          — Unemployment Rate, College Graduates, Bachelor&apos;s Degree, 20 to
          24 years (Percent, NSA), {`as of ${gradUnemployment.asOf}`}
        </p>
        <p>
          Junior vs. Experienced Openings:{" "}
          <SourceLink href={fab10.sourceUrl}>{fab10.source}</SourceLink>
          {` — US openings at the FAB 10, approximate counts, published ${formatDay(fab10.published)}, updated ${formatDay(fab10.updated)}`}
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
          Note: JOLTS data is not seasonally adjusted, and FRED has no
          seasonally adjusted version for the Information sector — use the
          12-month average or the year-over-year chart to see past seasonal
          swings. Indeed data is already seasonally adjusted. Completions are
          interpolated monthly from spring commencement anchor points. 2023-28
          estimated/projected
          using Taulbee&apos;s measured −4.3% YoY bachelor&apos;s degree production
          decline at PhD-granting CS depts.
        </p>
      </footer>
    </main>
  );
}

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      className="underline hover:text-gray-600"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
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
