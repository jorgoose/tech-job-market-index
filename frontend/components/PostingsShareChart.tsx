"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import {
  SHARE_LINES,
  shareData,
  type ShareDatum,
  type ShareKey,
} from "@/lib/postingsShare";
import { useIsMobile } from "@/lib/useIsMobile";

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    dataKey: string;
    payload: ShareDatum;
  }>;
}) {
  if (!active || !payload?.length) return null;
  const { label, partial } = payload[0].payload;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-2 sm:p-3 text-xs sm:text-sm">
      <p className="font-semibold text-gray-700 mb-1">
        {label}
        {partial && " (partial month)"}
      </p>
      {payload.map((entry) => (
        <p key={entry.dataKey} style={{ color: entry.color }}>
          {entry.name}:{" "}
          <span className="font-mono font-semibold">
            {entry.value.toFixed(1)}
          </span>
        </p>
      ))}
    </div>
  );
}

export default function PostingsShareChart() {
  const isMobile = useIsMobile();
  const [hidden, setHidden] = useState<ShareKey[]>([]);

  return (
    <div>
      {/* Legend; the comparison sectors can be switched off */}
      <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
        {SHARE_LINES.map(({ key, label, color }) => {
          const swatch = (
            <span
              className="inline-block h-0.5 w-4"
              style={{ backgroundColor: color }}
            />
          );
          if (key === "software") {
            return (
              <span
                key={key}
                className="inline-flex items-center gap-2 py-1.5 pr-2 font-semibold text-gray-700"
              >
                {swatch}
                {label}
              </span>
            );
          }
          const shown = !hidden.includes(key);
          return (
            <button
              key={key}
              onClick={() =>
                setHidden((keys) =>
                  shown ? [...keys, key] : keys.filter((k) => k !== key)
                )
              }
              aria-pressed={shown}
              className={`inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 transition-colors hover:bg-gray-50 ${
                shown ? "bg-white text-gray-600" : "bg-gray-50 text-gray-400 line-through"
              }`}
            >
              {swatch}
              {label}
            </button>
          );
        })}
      </div>

      <div className="w-full h-[300px] sm:h-[360px] md:h-[440px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={shareData}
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
              domain={["auto", "auto"]}
              tick={{ fontSize: isMobile ? 9 : 11 }}
              width={isMobile ? 35 : 50}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={100}
              stroke="#6B7280"
              strokeDasharray="6 4"
              opacity={0.6}
              label={{
                value: "Feb 2020 = 100",
                position: "insideBottomRight",
                fill: "#6B7280",
                fontSize: 10,
              }}
            />
            {SHARE_LINES.filter(({ key }) => !hidden.includes(key)).map(
              ({ key, label, color }) => {
                const strokeWidth =
                  (key === "software" ? 2.5 : 1.5) - (isMobile ? 0.5 : 0);
                return (
                  <Line
                    key={key}
                    type="linear"
                    dataKey={key}
                    name={label}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    // Only a partial month gets a (hollow) marker
                    dot={({ cx, cy, index, payload }) =>
                      payload.partial && cy != null ? (
                        <circle
                          key={index}
                          cx={cx}
                          cy={cy}
                          r={3.5}
                          fill="#fff"
                          stroke={color}
                          strokeWidth={1.5}
                        />
                      ) : (
                        <g key={index} />
                      )
                    }
                  />
                );
              }
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
