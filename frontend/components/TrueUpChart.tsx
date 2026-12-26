"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { formatDay, trueUp } from "@/lib/trueup";
import { useIsMobile } from "@/lib/useIsMobile";

const JOB_COLOR = "#E63946";

const data = trueUp.observations.map(({ date, value }) => ({
  ts: Date.parse(date),
  value,
}));

/** Timestamps of every `monthStep`-th month start within the data's range. */
function monthTicks(monthStep: number) {
  const first = data[0].ts;
  const last = data[data.length - 1].ts;
  const year = new Date(first).getUTCFullYear();
  const ticks: number[] = [];
  for (let month = 0; ; month += monthStep) {
    const ts = Date.UTC(year, month, 1);
    if (ts > last) return ticks;
    if (ts >= first) ticks.push(ts);
  }
}

const halfYearTicks = monthTicks(6);
const yearTicks = monthTicks(12);

function formatTick(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: { ts: number; value: number } }>;
}) {
  if (!active || !payload?.length) return null;
  const { ts, value } = payload[0].payload;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-2 sm:p-3 text-xs sm:text-sm">
      <p className="font-semibold text-gray-700 mb-1">{formatDay(ts)}</p>
      <p style={{ color: JOB_COLOR }}>
        Open Tech Jobs:{" "}
        <span className="font-mono font-semibold">
          {value.toLocaleString("en-US")}
        </span>
      </p>
    </div>
  );
}

export default function TrueUpChart() {
  const isMobile = useIsMobile();

  return (
    <div className="w-full h-[280px] sm:h-[340px] md:h-[420px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={
            isMobile
              ? { top: 5, right: 10, left: 0, bottom: 5 }
              : { top: 10, right: 20, left: 0, bottom: 10 }
          }
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis
            dataKey="ts"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            ticks={isMobile ? yearTicks : halfYearTicks}
            tickFormatter={formatTick}
            tick={{ fontSize: isMobile ? 9 : 11 }}
            interval={0}
            angle={isMobile ? -45 : -30}
            textAnchor="end"
            height={isMobile ? 45 : 60}
          />
          <YAxis
            domain={[0, "auto"]}
            tick={{ fill: JOB_COLOR, fontSize: isMobile ? 9 : 11 }}
            tickFormatter={(v: number) => `${v / 1000}K`}
            width={isMobile ? 35 : 50}
          />
          <Tooltip content={<CustomTooltip />} />
          {/* Linear segments: no smoothing between the published weekly points */}
          <Area
            type="linear"
            dataKey="value"
            name="Open Tech Jobs"
            fill={JOB_COLOR}
            fillOpacity={0.08}
            stroke={JOB_COLOR}
            strokeWidth={isMobile ? 1.5 : 2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
