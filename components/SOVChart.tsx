"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { RunRecord } from "@/lib/storage";

interface SOVChartProps {
  runs: RunRecord[];
}

const TOP_APPS = ["Clue", "Flo", "Natural Cycles", "Stardust"];
const COLORS: Record<string, string> = {
  Clue: "#E13336",
  Flo: "#2D4974",
  "Natural Cycles": "#6B7280",
  Stardust: "#9CA3AF",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SOVChart({ runs }: SOVChartProps) {
  if (runs.length === 0) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ background: "#FAF6F4", color: "#6B7280" }}
      >
        No data yet. Run a check to populate the chart.
      </div>
    );
  }

  const data = runs.map((run) => {
    const total = run.results.length;
    const point: Record<string, string | number> = {
      label: formatDate(run.timestamp),
    };
    for (const app of TOP_APPS) {
      const count = run.results.filter((r) => r.detectedApps.includes(app)).length;
      point[app] = total > 0 ? Math.round((count / total) * 100) : 0;
    }
    return point;
  });

  return (
    <div className="rounded-xl p-6" style={{ background: "#FAF6F4" }}>
      <h2 className="text-sm font-semibold uppercase tracking-widest mb-5" style={{ color: "#6B7280" }}>
        Share of Voice Over Time
      </h2>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickLine={false}
            axisLine={false}
            domain={[0, 100]}
          />
          <Tooltip
            formatter={(value: number) => [`${value}%`]}
            contentStyle={{
              border: "none",
              borderRadius: "8px",
              background: "white",
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              fontSize: "12px",
            }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
          />
          {TOP_APPS.map((app) => (
            <Line
              key={app}
              type="monotone"
              dataKey={app}
              stroke={COLORS[app]}
              strokeWidth={app === "Clue" ? 2.5 : 1.5}
              dot={{ r: 3, fill: COLORS[app] }}
              activeDot={{ r: 5 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
