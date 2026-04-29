"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { RunRecord } from "@/lib/storage";
import { CATEGORIES, Category } from "@/lib/prompts";

interface CategoryBreakdownProps {
  runs: RunRecord[];
}

export default function CategoryBreakdown({ runs }: CategoryBreakdownProps) {
  if (runs.length === 0) {
    return (
      <div
        className="rounded-xl p-8 text-center"
        style={{ background: "#FAF6F4", color: "#6B7280" }}
      >
        No data yet.
      </div>
    );
  }

  const latest = runs[runs.length - 1];

  const data = CATEGORIES.map((cat) => {
    const catResults = latest.results.filter((r) => r.category === cat);
    const clueCount = catResults.filter((r) => r.clueDetected).length;
    const rate = catResults.length > 0 ? Math.round((clueCount / catResults.length) * 100) : 0;
    return { category: cat, rate, total: catResults.length };
  });

  return (
    <div className="rounded-xl p-6" style={{ background: "#FAF6F4" }}>
      <h2 className="text-sm font-semibold uppercase tracking-widest mb-5" style={{ color: "#6B7280" }}>
        Clue Citation Rate by Category
      </h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 48, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 11, fill: "#9CA3AF" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="category"
            tick={{ fontSize: 12, fill: "#374151" }}
            tickLine={false}
            axisLine={false}
            width={80}
          />
          <Tooltip
            formatter={(value: number) => [`${value}%`, "Citation rate"]}
            contentStyle={{
              border: "none",
              borderRadius: "8px",
              background: "white",
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
              fontSize: "12px",
            }}
            cursor={{ fill: "rgba(0,0,0,0.04)" }}
          />
          <Bar dataKey="rate" radius={[0, 4, 4, 0]} maxBarSize={32}>
            {data.map((entry) => (
              <Cell
                key={entry.category}
                fill={entry.rate >= 60 ? "#E13336" : entry.rate >= 30 ? "#2D4974" : "#9CA3AF"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
