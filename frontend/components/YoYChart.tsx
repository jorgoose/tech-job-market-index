"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import { formatPct, yoyData } from "@/lib/yoy";
import { useIsMobile } from "@/lib/useIsMobile";

const JOLTS_COLOR = "#E63946";
const INDEED_COLOR = "#6A4C93";

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string; dataKey: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-2 sm:p-3 text-xs sm:text-sm">
      <p className="font-semibold text-gray-700 mb-1">
        {label} vs. a year earlier
      </p>
      {payload
        .filter((entry) => entry.value != null)
        .map((entry) => (
          <p key={entry.dataKey} style={{ color: entry.color }}>
            {entry.name}:{" "}
            <span className="font-mono font-semibold">
              {formatPct(entry.value)}
            </span>
          </p>
        ))}
    </div>
  );
}

export default function YoYChart() {
  const isMobile = useIsMobile();
  const strokeWidth = isMobile ? 1.5 : 2;

  return (
    <div className="w-full h-[280px] sm:h-[340px] md:h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={yoyData}
          margin={
            isMobile
              ? { top: 5, right: 10, left: 0, bottom: 5 }
              : { top: 10, right: 20, left: 0, bottom: 10 }
          }
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: isMobile ? 9 : 11 }}
            interval={isMobile ? 11 : 5}
            angle={isMobile ? -45 : -30}
            textAnchor="end"
            height={isMobile ? 45 : 60}
          />
          <YAxis
            tick={{ fontSize: isMobile ? 9 : 11 }}
            tickFormatter={(v: number) => `${v}%`}
            width={isMobile ? 40 : 50}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{
              paddingTop: isMobile ? 4 : 12,
              fontSize: isMobile ? 11 : 14,
            }}
            iconType="plainline"
          />
          <ReferenceLine y={0} stroke="#6B7280" opacity={0.6} />
          <Line
            type="linear"
            dataKey="jolts"
            name="JOLTS Info Sector"
            stroke={JOLTS_COLOR}
            strokeWidth={strokeWidth}
            dot={false}
          />
          <Line
            type="linear"
            dataKey="indeed"
            name="Indeed Software Dev"
            stroke={INDEED_COLOR}
            strokeWidth={strokeWidth}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
