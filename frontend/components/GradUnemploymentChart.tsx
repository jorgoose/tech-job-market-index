"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { gradUnemploymentData } from "@/lib/gradUnemployment";
import { useIsMobile } from "@/lib/useIsMobile";

const RATE_COLOR = "#457B9D";

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number | null }>;
  label?: string;
}) {
  const rate = payload?.[0]?.value;
  if (!active || rate == null) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-2 sm:p-3 text-xs sm:text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p style={{ color: RATE_COLOR }}>
        Unemployment rate:{" "}
        <span className="font-mono font-semibold">{rate.toFixed(1)}%</span>
      </p>
    </div>
  );
}

export default function GradUnemploymentChart() {
  const isMobile = useIsMobile();

  return (
    <div className="w-full h-[240px] sm:h-[280px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={gradUnemploymentData}
          margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          {/* A label every four years */}
          <XAxis
            dataKey="label"
            tick={{ fontSize: isMobile ? 9 : 11 }}
            interval={47}
            angle={-45}
            textAnchor="end"
            height={50}
          />
          <YAxis
            domain={[0, "auto"]}
            tick={{ fill: RATE_COLOR, fontSize: isMobile ? 9 : 11 }}
            tickFormatter={(v: number) => `${v}%`}
            width={35}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="linear"
            dataKey="rate"
            name="Unemployment rate"
            stroke={RATE_COLOR}
            strokeWidth={1.5}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
